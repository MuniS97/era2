import {
  Download,
  MoreHorizontal,
  RotateCcw,
  Search,
  Trash2,
  X,
} from "lucide-react";
import { ModelGlyph, CreditTag } from "@/shared/ui/era/ModelGlyph";
import { Chip } from "@/shared/ui/era/Chip";
import { Button } from "@/shared/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/shared/ui/dropdown-menu";
import { cn } from "@/shared/lib/utils";

/* ─── Хардкод-данные демки ─────────────────────────────────────────────── */
type DemoType = "text" | "image" | "video" | "audio";
type DemoStatus = "queued" | "running" | "done" | "failed" | "canceled";

interface DemoTask {
  id: string;
  type: DemoType;
  status: DemoStatus;
  modelName: string;
  prompt: string;
  credits: number;
  progress?: number;
  error?: string;
  duration?: string;
  queuePosition?: number;
}

const TASKS: DemoTask[] = [
  {
    id: "1",
    type: "image",
    status: "running",
    modelName: "Nano Banana",
    prompt: "Сгенерируй минималистичный логотип для кофейни третьей волны: тёплая палитра, тонкие линии, знак из зерна и капли",
    credits: 12,
    progress: 72,
  },
  {
    id: "2",
    type: "video",
    status: "running",
    modelName: "Veo 3",
    prompt: "30-секундный ролик: рассвет над горным озером, плавный облёт камеры, кинематографичная цветокоррекция",
    credits: 120,
    progress: 35,
  },
  {
    id: "3",
    type: "text",
    status: "queued",
    modelName: "Claude",
    prompt: "Составь контент-план на месяц для Telegram-канала про нейросети: рубрики, темы и частота публикаций",
    credits: 4,
    queuePosition: 1,
  },
  {
    id: "4",
    type: "audio",
    status: "queued",
    modelName: "ElevenLabs",
    prompt: "Озвучь дикторским мужским голосом краткий анонс продукта, спокойная интонация",
    credits: 30,
    queuePosition: 2,
  },
  {
    id: "5",
    type: "text",
    status: "done",
    modelName: "Gemini",
    prompt: "Переведи на английский и адаптируй под маркетинг описание онлайн-курса по дизайну",
    credits: 3,
    duration: "7 сек",
  },
  {
    id: "6",
    type: "image",
    status: "done",
    modelName: "Seedream 5.0 Lite",
    prompt: "Изометрическая иллюстрация рабочего стола разработчика в тёплых тонах",
    credits: 10,
    duration: "18 сек",
  },
  {
    id: "7",
    type: "video",
    status: "failed",
    modelName: "Kling Video",
    prompt: "Рекламный ролик автомобиля на горном серпантине с динамичной камерой",
    credits: 0,
    error: "Превышено время ожидания ответа провайдера. Попробуйте повторить генерацию.",
  },
  {
    id: "8",
    type: "text",
    status: "canceled",
    modelName: "DeepSeek",
    prompt: "Напиши длинную статью на 3000 слов про историю развития нейросетей",
    credits: 0,
  },
];

/* ─── Статус-бейдж (mono 10px uppercase, цвета по токенам) ─────────────── */
const STATUS_META: Record<DemoStatus, { label: string; classes: string }> = {
  queued: { label: "В очереди", classes: "bg-muted text-muted-foreground border-border" },
  running: { label: "Идёт", classes: "bg-primary/15 text-primary border-primary/30" },
  done: { label: "Готово", classes: "bg-emerald-500/15 text-emerald-400 border-emerald-500/30" },
  failed: { label: "Ошибка", classes: "bg-destructive/15 text-destructive border-destructive/30" },
  canceled: { label: "Отменено", classes: "bg-muted/40 text-muted-foreground/70 border-border" },
};

function StatusBadge({ status }: { status: DemoStatus }) {
  const meta = STATUS_META[status];
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 px-2 py-0.5 rounded-full border",
        "font-mono text-[10px] font-bold uppercase tracking-[0.14em] leading-none",
        meta.classes,
      )}
    >
      {status === "running" && (
        <span className="size-1.5 rounded-full bg-primary animate-pulse-dot" aria-hidden />
      )}
      {meta.label}
    </span>
  );
}

/* ─── Простой прогресс-бар ─────────────────────────────────────────────── */
function ProgressBar({ value, failed }: { value: number; failed?: boolean }) {
  return (
    <div className="flex items-center gap-2">
      <div className="relative h-1.5 flex-1 overflow-hidden rounded-full bg-muted">
        <div
          className={cn("h-full rounded-full transition-[width] duration-300", failed ? "bg-destructive" : "bg-primary")}
          style={{ width: `${value}%` }}
        />
      </div>
      <span className="font-mono tabular-nums text-xs text-muted-foreground shrink-0">{value}%</span>
    </div>
  );
}

/* ─── Кнопки действий по статусу ───────────────────────────────────────── */
function TaskActions({ status }: { status: DemoStatus }) {
  return (
    <div className="flex items-center gap-1">
      {(status === "queued" || status === "running") && (
        <Button variant="ghost" size="sm">
          <X />
          Отмена
        </Button>
      )}
      {(status === "failed" || status === "canceled") && (
        <Button variant="ghost" size="sm">
          <RotateCcw />
          Повторить
        </Button>
      )}
      {status === "done" && (
        <Button variant="ghost" size="sm">
          <Download />
          Скачать
        </Button>
      )}
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button variant="quiet" size="icon" className="h-8 w-8" aria-label="Действия">
            <MoreHorizontal />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end">
          <DropdownMenuItem className="text-destructive focus:text-destructive">
            <Trash2 />
            Удалить
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    </div>
  );
}

/* ─── Мета-строка задачи ───────────────────────────────────────────────── */
function TaskMeta({ task }: { task: DemoTask }) {
  return (
    <div className="mt-1.5 flex items-center gap-2 flex-wrap text-xs text-muted-foreground">
      <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full bg-secondary text-foreground">
        {task.modelName}
        <CreditTag value={task.credits} />
      </span>
      {task.status === "running" && <span className="font-mono tabular-nums">~1 мин 20 сек</span>}
      {task.status === "done" && task.duration && (
        <span className="font-mono tabular-nums">{task.duration}</span>
      )}
      {task.status === "queued" && task.queuePosition != null && (
        <span className="font-mono tabular-nums">позиция {task.queuePosition}</span>
      )}
    </div>
  );
}

/* ─── Содержимое одной задачи (общее для строки и карточки) ────────────── */
function TaskBody({ task }: { task: DemoTask }) {
  return (
    <>
      <p className="text-sm text-foreground line-clamp-1">{task.prompt}</p>
      {task.status === "running" && task.progress != null && (
        <div className="mt-2">
          <ProgressBar value={task.progress} />
        </div>
      )}
      {task.status === "failed" && task.error && (
        <p className="mt-1 text-sm text-destructive">{task.error}</p>
      )}
      <TaskMeta task={task} />
    </>
  );
}

/* ─── Счётчики ─────────────────────────────────────────────────────────── */
function QueueStats() {
  const cards: { label: string; count: number; accent: string }[] = [
    { label: "В очереди", count: TASKS.filter((t) => t.status === "queued").length, accent: "text-muted-foreground" },
    { label: "Идёт", count: TASKS.filter((t) => t.status === "running").length, accent: "text-primary" },
    { label: "Готово", count: TASKS.filter((t) => t.status === "done").length, accent: "text-emerald-400" },
    { label: "Ошибка", count: TASKS.filter((t) => t.status === "failed").length, accent: "text-destructive" },
  ];
  return (
    <div className="grid grid-cols-2 gap-3 min-[481px]:grid-cols-4">
      {cards.map((card) => (
        <div key={card.label} className="rounded-lg border border-border bg-card p-3">
          <div className={cn("font-mono tabular-nums text-2xl font-semibold leading-none", card.accent)}>
            {card.count}
          </div>
          <div className="mt-1.5 text-xs text-muted-foreground">{card.label}</div>
        </div>
      ))}
    </div>
  );
}

/* ─── Тулбар (визуальный, без логики) ─────────────────────────────────── */
const STATUS_CHIPS = ["Все", "В очереди", "Идёт", "Готово", "Ошибка"];

function QueueToolbar() {
  return (
    <div className="flex flex-col gap-3">
      <div className="flex items-center gap-2 overflow-x-auto no-scrollbar">
        {STATUS_CHIPS.map((label, index) => (
          <Chip key={label} active={index === 0} className="shrink-0">
            {label}
          </Chip>
        ))}
      </div>
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative w-full sm:max-w-xs">
          <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
          <input
            readOnly
            placeholder="Поиск по промпту…"
            className="h-10 w-full rounded-full border border-border bg-card pl-9 pr-4 text-sm text-foreground placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          />
        </div>
        <select
          defaultValue="newest"
          className="h-10 rounded-full border border-border bg-card px-4 text-sm text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          <option value="newest">Сначала новые</option>
          <option value="oldest">Сначала старые</option>
        </select>
      </div>
    </div>
  );
}

/* ─── Плавающий статус-бар (статичный) ─────────────────────────────────── */
function StatusBar() {
  const mini = TASKS.filter((t) => t.status === "running");
  return (
    <div className="fixed inset-x-0 bottom-0 z-50 pb-[env(safe-area-inset-bottom)] sm:inset-x-auto sm:bottom-6 sm:right-6 sm:w-[340px] sm:pb-0">
      <div className="overflow-hidden rounded-t-2xl border border-border bg-card shadow-[0_20px_60px_-20px_rgba(0,0,0,0.45)] sm:rounded-[20px]">
        <div className="flex items-center gap-2 px-4 pt-3 pb-2">
          <span className="size-1.5 rounded-full bg-primary animate-pulse-dot" aria-hidden />
          <h3 className="text-sm font-semibold text-foreground">
            Генерации идут · <span className="font-mono tabular-nums">2</span> активны ·{" "}
            <span className="font-mono tabular-nums">54%</span>
          </h3>
        </div>
        <div className="flex flex-col gap-2.5 px-4 pb-3">
          {mini.map((task) => (
            <div key={task.id} className="flex items-center gap-2.5">
              <ModelGlyph name={task.modelName} size={28} className="shrink-0" />
              <div className="min-w-0 flex-1">
                <p className="truncate text-xs text-foreground">{task.prompt}</p>
                <div className="mt-1">
                  <ProgressBar value={task.progress ?? 0} />
                </div>
              </div>
            </div>
          ))}
        </div>
        <button
          type="button"
          className="flex w-full items-center justify-center gap-1.5 border-t border-border px-4 py-2.5 text-sm font-medium text-primary transition-colors hover:bg-muted/40"
        >
          Открыть очередь →
        </button>
      </div>
    </div>
  );
}

/* ─── Страница-демо ────────────────────────────────────────────────────── */
export default function QueueDemoPage() {
  return (
    <div className="p-4 md:p-6 pb-40 space-y-6">
      {/* Шапка */}
      <header className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div className="space-y-2">
          <h1 className="text-3xl md:text-4xl font-semibold tracking-tight">Очередь генераций</h1>
          <p className="text-muted-foreground">
            Задачи обрабатываются по очереди и обновляются в реальном времени.
          </p>
        </div>
        <Button variant="ghost" size="sm" className="shrink-0">
          <Trash2 />
          Очистить готовые
        </Button>
      </header>

      <QueueStats />
      <QueueToolbar />

      {/* Desktop/tablet — строки */}
      <div className="hidden md:flex flex-col gap-3">
        {TASKS.map((task) => (
          <div
            key={task.id}
            className="group flex items-start gap-3 rounded-lg border border-border bg-card p-3 transition-colors hover:bg-muted/40"
          >
            <ModelGlyph name={task.modelName} size={44} className="shrink-0" />
            <div className="min-w-0 flex-1">
              <TaskBody task={task} />
            </div>
            <div className="flex flex-col items-end gap-2 shrink-0">
              <StatusBadge status={task.status} />
              <TaskActions status={task.status} />
            </div>
          </div>
        ))}
      </div>

      {/* Mobile — карточки */}
      <div className="flex md:hidden flex-col gap-3">
        {TASKS.map((task) => (
          <div key={task.id} className="flex w-full flex-col gap-3 rounded-xl border border-border bg-card p-4">
            <div className="flex items-start justify-between gap-3">
              <ModelGlyph name={task.modelName} size={44} className="shrink-0" />
              <StatusBadge status={task.status} />
            </div>
            <TaskBody task={task} />
            <div className="flex items-center justify-end border-t border-border pt-2">
              <TaskActions status={task.status} />
            </div>
          </div>
        ))}
      </div>

      <StatusBar />
    </div>
  );
}
