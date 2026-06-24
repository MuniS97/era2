# Очередь генераций (`features/generation-queue`)

«Менеджер загрузок» для AI-генераций: страница `/queue` со списком задач, фильтрами, сортировкой и
поиском, плюс глобальный плавающий статус-бар поверх любого экрана. Локаль — ru.

## Архитектура (FSD)

```
entities/generation-task   тип GenerationTask, TaskStatus, демо-сид QUEUE_SEED
features/generation-queue   состояние, движок, UI-примитивы, статус-бар
widgets/generation-queue    GenerationQueue — единственный consumer стора
pages/QueuePage             тонкая страница
```

| Слой фичи | Что внутри |
|---|---|
| `model/` | `types`, `queueReducer`, `selectors`, `queueEngine`, `QueueProvider`, `useQueue`, `config` |
| `ui/` | `StatusBadge`, `ProgressBar`, `TaskRow`/`TaskCard`/`TaskActions`, `QueueStats`, `QueueToolbar`, `states/*`, `GenerationStatusBar`, `StatusBarMiniRow` |
| `lib/` | `formatEta` (форматтеры времени), `preview` (маппер превью) |

## Ключевые решения

### Стейт-менеджмент: Context + useReducer, один провайдер
Состояние очереди живёт в **одном** `QueueProvider`, смонтированном в `app/providers/AppProviders`
(внутри `AuthProvider`, снаружи `RouterProvider`). Почему один: и страница `/queue`, и глобальный
статус-бар читают **один источник правды** через `useQueue()` — счётчики и прогресс всегда совпадают,
никакого дублирования/рассинхрона состояния. Редьюсер — чистый конечный автомат статусов
(`queued→running→done/failed/canceled`, `failed/canceled→queued` по retry; `done` терминальный).
Нелегальные переходы — no-op (без исключений). Все числа и видимый список выдаются **только селекторами**
(`selectCounts`, `selectActiveCount`, `selectAverageProgress`, `selectVisibleTasks`, `selectQueuePositions`,
`pickNextQueued`) — компоненты ничего не считают сами.

### Движок (`queueEngine.ts`)
Не мутирует state — влияет только через `dispatch`. Параметры в `config.ts`:
- `MAX_CONCURRENT = 2` — одновременно не больше двух `running`; свободный слот подхватывает следующую
  `queued` по FIFO (`pickNextQueued`).
- Тики `~400–700 мс` (один `setTimeout`-цикл со случайным интервалом), шаг прогресса с джиттером.
- `~15%` задач уходят в `failed`: порог сбоя разыгрывается **один раз на задачу** (движок-локальный `Map`),
  а не на каждом тике — поэтому именно ~15% задач, а не «почти все».
- Длительности по типу: text/image быстрее, video/audio заметно дольше (`DURATION_BY_TYPE`).
- `stop()` гасит таймер и чистит рантайм; `start()` идемпотентен — в **StrictMode** (двойной маунт в dev)
  не плодит циклы и интервалы. `getState` отдаёт свежий снапшот через `ref`, движок не пересоздаётся.
- `cancel` мгновенно замораживает: отменённая задача больше не `running`, движок её не «дотикивает».

### Персистентность
Ключ `localStorage["era2_queue"]` (префикс `era2_`, как `era2_auth`). Запись — с **дебаунсом ~700 мс**,
чтобы не писать на каждый тик прогресса. При восстановлении все `running → queued` (прогресс/таймеры
сбрасываются): таймеры не переживают перезагрузку страницы, и «зависших» running без живого тика быть не
должно — корректнее вернуть их в очередь и дать движку поднять заново. Нет сохранённого — берём `QUEUE_SEED`.
Инициализация эмулирует загрузку (`INIT_START` → ~600 мс → ~10% `INIT_ERROR`, иначе `INIT_SUCCESS`),
StrictMode-safe через флаг отмены в эффекте.

### Роутинг
Проект использует **кастомный роутер** (`shared/routing`, History API + событие `era2:navigation`).
Путь `/queue` зарегистрирован в `app/router/index.tsx` (`Record<path, Component>`). Пункт «Очередь»
(`ListChecks`) добавлен в `Sidebar`; `/queue` добавлен в `sidebarPages` Layout, чтобы сайдбар сохранялся.

### Статус-бар
`GenerationStatusBar` смонтирован в `App.tsx` **сиблингом `CornerPromo`** (внутри `AppProviders`, т.е.
внутри `QueueProvider`) — поверх контента, не внутри страницы. Состояния по числу активных задач:
0 → ничего; 1 → компактная карточка; ≥2 → раскрытый виджет с мини-списком; бонус — сворачивание в пилюлю
(локальный UI-стейт, не в сторе). На самой `/queue` бар **скрыт** (`pathname === "/queue" → null`), чтобы
не дублировать экран. z-index: бар `z-50` < `CornerPromo` `z-60` < тосты (`z-100`/sonner).
Адаптив: desktop — снизу-справа `w-340`; mobile — полноширинная панель снизу с `env(safe-area-inset-bottom)`.

### Дизайн-токены
Добавлен семантический токен `--success`/`--color-success` (в `:root` и `.dark`) по аналогии с
`destructive` — зелёный в тон «warm coal». Маппинг статусов на токены (никаких сырых цветов):
`queued → muted`, `running → primary`, `done → success`, `failed → destructive`, `canceled → muted` (приглушённый).

### Шрифт
Цифры/проценты/имена моделей — `font-mono tabular-nums` (Geist Mono из проекта). Geist/Geist Mono уже
подключены глобально в `styles.css` — кастомный фолбэк не понадобился.

## Анимации и доступность
- **framer-motion**: появление/удаление строк списка (`AnimatePresence` + `layout`, мягкий fade/slide),
  плавный показ/скрытие статус-бара. Прогресс-бар — CSS `transition-[width]`.
- **prefers-reduced-motion**: через `useReducedMotion()` движение убирается (остаётся лёгкий fade),
  у прогресс-бара — `motion-reduce:transition-none`.
- **a11y**: `role="progressbar"` + `aria-valuenow/min/max`; `aria-label` на иконочных кнопках; чипы фильтров
  с `aria-pressed` и групповыми `role="group"`/`aria-label`; фокус-стили через `ring`-токен; dropdown-menu и
  alert-dialog доступны из коробки (Radix).

## Бонусы (реализованы)
- **Undo** на «Удалить» и «Очистить готовые»: `RESTORE_TASKS` + sonner-toast с кнопкой «Отменить» (~5 с).
- **Фильтр по типу** (чипы Текст/Изображение/Видео/Аудио) — опционально через пропсы `QueueToolbar`.
- **prefers-reduced-motion** — см. выше.

## За рамками
- **Бэкенд**: данные — демо-сид + эмуляция движка; реальных API-вызовов генерации нет.
- Скачивание результата — заглушка (toast).
- Интеграция с другими экранами (создание задачи из workspace), виртуализация длинных списков и
  drag-to-reorder — не входили в объём.
