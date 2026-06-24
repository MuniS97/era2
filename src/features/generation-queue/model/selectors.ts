import type { GenerationTask } from "@/entities/generation-task";
import type { QueueState } from "./types";

export interface QueueCounts {
  queued: number;
  running: number;
  done: number;
  failed: number;
}

/** Счётчики по статусам — единственный источник чисел для UI. */
export function selectCounts(state: QueueState): QueueCounts {
  const counts: QueueCounts = { queued: 0, running: 0, done: 0, failed: 0 };
  for (const task of state.tasks) {
    if (task.status === "queued") counts.queued += 1;
    else if (task.status === "running") counts.running += 1;
    else if (task.status === "done") counts.done += 1;
    else if (task.status === "failed") counts.failed += 1;
  }
  return counts;
}

/** Активные задачи (для статус-бара): running + queued. */
export function selectActiveCount(state: QueueState): number {
  return state.tasks.reduce(
    (acc, task) => (task.status === "running" || task.status === "queued" ? acc + 1 : acc),
    0,
  );
}

/** Усреднённый прогресс по активным задачам — «X%» в статус-баре. 0, если активных нет. */
export function selectAverageProgress(state: QueueState): number {
  let sum = 0;
  let count = 0;
  for (const task of state.tasks) {
    if (task.status === "running" || task.status === "queued") {
      sum += task.progress;
      count += 1;
    }
  }
  return count === 0 ? 0 : Math.round(sum / count);
}

/** Видимый список: фильтр по статусу + типу + поиск по prompt + сортировка. */
export function selectVisibleTasks(state: QueueState): GenerationTask[] {
  const query = state.search.trim().toLowerCase();

  const filtered = state.tasks.filter((task) => {
    if (state.filterStatus !== "all" && task.status !== state.filterStatus) return false;
    if (state.typeFilter !== "all" && task.type !== state.typeFilter) return false;
    if (query && !task.prompt.toLowerCase().includes(query)) return false;
    return true;
  });

  // Копия перед сортировкой — не мутируем state.tasks.
  const sorted = [...filtered];
  switch (state.sort) {
    case "newest":
      sorted.sort((a, b) => b.createdAt - a.createdAt);
      break;
    case "oldest":
      sorted.sort((a, b) => a.createdAt - b.createdAt);
      break;
    case "progress":
      sorted.sort((a, b) => b.progress - a.progress);
      break;
  }
  return sorted;
}

/**
 * Проставить queuePosition для задач в статусе queued (FIFO по createdAt, нумерация с 1).
 * Прочие задачи возвращаются без queuePosition.
 */
export function selectQueuePositions(tasks: GenerationTask[]): GenerationTask[] {
  const order = tasks
    .filter((task) => task.status === "queued")
    .sort((a, b) => a.createdAt - b.createdAt);

  const positionById = new Map<string, number>();
  order.forEach((task, index) => positionById.set(task.id, index + 1));

  return tasks.map((task) =>
    task.status === "queued"
      ? { ...task, queuePosition: positionById.get(task.id) }
      : { ...task, queuePosition: undefined },
  );
}

/** Следующая queued по FIFO (для движка при освободившемся слоте). */
export function pickNextQueued(tasks: GenerationTask[]): GenerationTask | undefined {
  let next: GenerationTask | undefined;
  for (const task of tasks) {
    if (task.status !== "queued") continue;
    if (!next || task.createdAt < next.createdAt) next = task;
  }
  return next;
}
