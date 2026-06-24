import { useEffect, useMemo, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { Trash2 } from "lucide-react";
import { toast } from "sonner";
import type { GenerationTask } from "@/entities/generation-task";
import {
  EmptyState,
  ErrorState,
  LoadingState,
  QueueStats,
  QueueToolbar,
  TaskCard,
  TaskRow,
  selectQueuePositions,
  useQueue,
} from "@/features/generation-queue";
import { useIsMobile } from "@/shared/hooks/use-mobile";
import { Eyebrow } from "@/shared/ui/era/Eyebrow";
import { Button } from "@/shared/ui/button";

const SEARCH_DEBOUNCE_MS = 300;

/**
 * Виджет очереди — единственное место, где UI встречается со стором.
 * Тянет useQueue() и раздаёт данные/колбэки в «тупые» компоненты M5/M6.
 * Бизнес-логики тут нет — она в features/generation-queue/model.
 */
export function GenerationQueue() {
  const { state, derived, actions } = useQueue();

  // Debounce поиска: локальный инпут → setSearch через 300мс. QueueToolbar остаётся «тупым».
  const [searchInput, setSearchInput] = useState(state.search);
  useEffect(() => {
    const timer = setTimeout(() => actions.setSearch(searchInput), SEARCH_DEBOUNCE_MS);
    return () => clearTimeout(timer);
  }, [searchInput, actions]);

  const handleClearDone = () => {
    actions.clearDone();
    toast("Готовые задачи удалены", {
      duration: 5000,
      action: { label: "Отменить", onClick: () => actions.undo() },
    });
  };

  const handleRemove = (id: string) => {
    actions.remove(id);
    toast("Задача удалена", {
      duration: 5000,
      action: { label: "Отменить", onClick: () => actions.undo() },
    });
  };

  const resetFilters = () => {
    setSearchInput("");
    actions.setSearch("");
    actions.setStatusFilter("all");
    actions.setTypeFilter("all");
  };

  return (
    <div className="space-y-6">
      <header className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div className="space-y-2">
          <Eyebrow>Генерации · live</Eyebrow>
          <h1 className="text-3xl md:text-4xl font-semibold tracking-tight">Очередь генераций</h1>
          <p className="text-muted-foreground">
            Задачи обрабатываются по очереди и обновляются в реальном времени.
          </p>
        </div>

        <Button
          variant="ghost"
          size="sm"
          onClick={handleClearDone}
          disabled={derived.counts.done === 0}
          className="shrink-0"
        >
          <Trash2 />
          Очистить готовые
        </Button>
      </header>

      {state.phase === "loading" && <LoadingState />}

      {state.phase === "error" && <ErrorState onRetry={() => window.location.reload()} />}

      {state.phase === "ready" && (
        <>
          <QueueStats counts={derived.counts} />

          <QueueToolbar
            statusFilter={state.filterStatus}
            onStatusFilter={actions.setStatusFilter}
            typeFilter={state.typeFilter}
            onTypeFilter={actions.setTypeFilter}
            sort={state.sort}
            onSort={actions.setSort}
            search={searchInput}
            onSearch={setSearchInput}
          />

          <QueueList
            tasks={derived.visibleTasks}
            allTasks={state.tasks}
            onReset={resetFilters}
            onCancel={actions.cancel}
            onRetry={actions.retry}
            onRemove={handleRemove}
          />
        </>
      )}
    </div>
  );
}

interface QueueListProps {
  /** Уже отфильтрованные/отсортированные задачи (derived.visibleTasks). */
  tasks: GenerationTask[];
  /** Полный список — для empty-reason и расчёта позиций в очереди. */
  allTasks: GenerationTask[];
  onReset: () => void;
  onCancel: (id: string) => void;
  onRetry: (id: string) => void;
  onRemove: (id: string) => void;
}

function QueueList({ tasks, allTasks, onReset, onCancel, onRetry, onRemove }: QueueListProps) {
  // Адаптив через useIsMobile (а не дублирование DOM через CSS): монтируем только нужное
  // дерево — TaskRow/Card содержат dropdown/alert-dialog, дублировать их в разметке расточительно.
  const isMobile = useIsMobile();
  const reduce = useReducedMotion();

  // Позиции queued (FIFO) считаем селектором по полному списку и навешиваем на видимые.
  const positionById = useMemo(() => {
    const map = new Map<string, number | undefined>();
    for (const task of selectQueuePositions(allTasks)) {
      if (task.status === "queued") map.set(task.id, task.queuePosition);
    }
    return map;
  }, [allTasks]);

  if (tasks.length === 0) {
    return (
      <EmptyState reason={allTasks.length === 0 ? "no-tasks" : "no-results"} onReset={onReset} />
    );
  }

  const onDownload = (_id: string) => toast("Скачивание — заглушка");

  const Item = isMobile ? TaskCard : TaskRow;

  // Уважаем prefers-reduced-motion: при reduce — без сдвига/layout, только лёгкий fade.
  const variants = reduce
    ? { initial: { opacity: 0 }, animate: { opacity: 1 }, exit: { opacity: 0 } }
    : { initial: { opacity: 0, y: 8 }, animate: { opacity: 1, y: 0 }, exit: { opacity: 0, y: -8 } };

  return (
    <div className="flex flex-col gap-3">
      <AnimatePresence initial={false} mode="popLayout">
        {tasks.map((task) => (
          <motion.div
            key={task.id}
            layout={!reduce}
            initial={variants.initial}
            animate={variants.animate}
            exit={variants.exit}
            transition={{ duration: 0.2, ease: "easeOut" }}
          >
            <Item
              task={task.status === "queued" ? { ...task, queuePosition: positionById.get(task.id) } : task}
              onCancel={onCancel}
              onRetry={onRetry}
              onRemove={onRemove}
              onDownload={onDownload}
            />
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  );
}
