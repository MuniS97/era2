import type { GenerationTask, TaskStatus } from "@/entities/generation-task";
import type { QueueAction, QueueState } from "./types";

/**
 * Легальные переходы конечного автомата статусов.
 * done — терминальный (изменяется только через REMOVE/CLEAR_DONE, не переходом).
 */
const TRANSITIONS: Record<TaskStatus, readonly TaskStatus[]> = {
  queued: ["running", "canceled"],
  running: ["done", "failed", "canceled"],
  done: [],
  failed: ["queued"],
  canceled: ["queued"],
};

function canTransition(from: TaskStatus, to: TaskStatus): boolean {
  return TRANSITIONS[from].includes(to);
}

/** Применить патч к задаче по id; остальные задачи не трогаем (новый массив). */
function patchTask(
  tasks: GenerationTask[],
  id: string,
  patch: (task: GenerationTask) => GenerationTask,
): GenerationTask[] {
  let changed = false;
  const next = tasks.map((task) => {
    if (task.id !== id) return task;
    changed = true;
    return patch(task);
  });
  return changed ? next : tasks;
}

/**
 * Перевод статуса задачи с проверкой автомата.
 * Нелегальный переход возвращает исходный массив (no-op, без исключений).
 */
function transition(
  tasks: GenerationTask[],
  id: string,
  to: TaskStatus,
  patch: (task: GenerationTask) => GenerationTask,
): GenerationTask[] {
  const target = tasks.find((task) => task.id === id);
  if (!target || !canTransition(target.status, to)) return tasks;
  return patchTask(tasks, id, patch);
}

export function queueReducer(state: QueueState, action: QueueAction): QueueState {
  switch (action.type) {
    case "INIT_START":
      return { ...state, phase: "loading" };

    case "INIT_SUCCESS":
      return { ...state, phase: "ready", tasks: action.tasks };

    case "INIT_ERROR":
      return { ...state, phase: "error" };

    case "ADD_TASK":
      return { ...state, tasks: [...state.tasks, action.task] };

    case "START_TASK": {
      const tasks = transition(state.tasks, action.id, "running", (task) => ({
        ...task,
        status: "running",
        startedAt: Date.now(),
      }));
      return tasks === state.tasks ? state : { ...state, tasks };
    }

    case "PROGRESS": {
      const target = state.tasks.find((task) => task.id === action.id);
      // Прогресс осмыслен только для running.
      if (!target || target.status !== "running") return state;
      const progress = clampProgress(action.progress);
      const tasks = patchTask(state.tasks, action.id, (task) => ({
        ...task,
        progress,
        etaMs: action.etaMs,
      }));
      return tasks === state.tasks ? state : { ...state, tasks };
    }

    case "COMPLETE": {
      const tasks = transition(state.tasks, action.id, "done", (task) => {
        const finishedAt = Date.now();
        return {
          ...task,
          status: "done",
          progress: 100,
          finishedAt,
          durationMs: finishedAt - (task.startedAt ?? task.createdAt),
          etaMs: undefined,
        };
      });
      return tasks === state.tasks ? state : { ...state, tasks };
    }

    case "FAIL": {
      const tasks = transition(state.tasks, action.id, "failed", (task) => ({
        ...task,
        status: "failed",
        finishedAt: Date.now(),
        etaMs: undefined,
        error: action.error,
      }));
      return tasks === state.tasks ? state : { ...state, tasks };
    }

    case "CANCEL": {
      // Прогресс замораживается (оставляем как есть).
      const tasks = transition(state.tasks, action.id, "canceled", (task) => ({
        ...task,
        status: "canceled",
        finishedAt: Date.now(),
        etaMs: undefined,
      }));
      return tasks === state.tasks ? state : { ...state, tasks };
    }

    case "RETRY": {
      // createdAt НЕ меняем — сохраняем место в истории.
      const tasks = transition(state.tasks, action.id, "queued", (task) => ({
        ...task,
        status: "queued",
        progress: 0,
        error: undefined,
        startedAt: undefined,
        finishedAt: undefined,
        durationMs: undefined,
        etaMs: undefined,
      }));
      return tasks === state.tasks ? state : { ...state, tasks };
    }

    case "REMOVE": {
      const tasks = state.tasks.filter((task) => task.id !== action.id);
      return tasks.length === state.tasks.length ? state : { ...state, tasks };
    }

    case "CLEAR_DONE": {
      const tasks = state.tasks.filter((task) => task.status !== "done");
      return tasks.length === state.tasks.length ? state : { ...state, tasks };
    }

    case "SET_STATUS_FILTER":
      return state.filterStatus === action.value ? state : { ...state, filterStatus: action.value };

    case "SET_TYPE_FILTER":
      return state.typeFilter === action.value ? state : { ...state, typeFilter: action.value };

    case "SET_SORT":
      return state.sort === action.value ? state : { ...state, sort: action.value };

    case "SET_SEARCH":
      return state.search === action.value ? state : { ...state, search: action.value };

    case "RESTORE_TASKS":
      return { ...state, tasks: action.tasks };

    default:
      return assertNever(action);
  }
}

function clampProgress(value: number): number {
  if (Number.isNaN(value)) return 0;
  if (value < 0) return 0;
  if (value > 100) return 100;
  return value;
}

function assertNever(action: never): never {
  throw new Error(`Unhandled queue action: ${JSON.stringify(action)}`);
}
