import type { GenerationTask } from "@/entities/generation-task";
import {
  DURATION_BY_TYPE,
  FAIL_PROBABILITY,
  MAX_CONCURRENT,
  TICK_AVG_MS,
  randomError,
  randomTickDelay,
} from "./config";
import { pickNextQueued } from "./selectors";
import type { QueueAction, QueueState } from "./types";

type Dispatch = (action: QueueAction) => void;
type GetState = () => QueueState;

/** Эфемерные рантайм-данные задачи, живущие только в движке (не в state). */
interface TaskRuntime {
  /** Порог прогресса, на котором задача должна упасть; null — не упадёт. */
  failAt: number | null;
}

export interface QueueEngine {
  start: () => void;
  stop: () => void;
}

/**
 * Движок очереди. НЕ мутирует state — влияет только через dispatch.
 * Один setTimeout-цикл со случайным интервалом; stop() гарантированно его гасит.
 */
export function createQueueEngine(dispatch: Dispatch, getState: GetState): QueueEngine {
  let timer: ReturnType<typeof setTimeout> | null = null;
  let running = false;
  const runtime = new Map<string, TaskRuntime>();

  function scheduleNext(): void {
    timer = setTimeout(tick, randomTickDelay());
  }

  function ensureRuntime(task: GenerationTask): TaskRuntime {
    let entry = runtime.get(task.id);
    if (!entry) {
      entry = {
        failAt:
          Math.random() < FAIL_PROBABILITY
            ? // упасть где-то между 15% и 95% прогресса
              15 + Math.random() * 80
            : null,
      };
      runtime.set(task.id, entry);
    }
    return entry;
  }

  function advance(task: GenerationTask): void {
    const entry = ensureRuntime(task);

    // Случайный шаг: доля длительности типа с джиттером.
    const targetMs = DURATION_BY_TYPE[task.type];
    const baseStep = (100 * TICK_AVG_MS) / targetMs;
    const jitter = 0.6 + Math.random() * 0.8; // 0.6..1.4
    const next = Math.min(100, task.progress + baseStep * jitter);

    // Сбой по заранее выбранному порогу.
    if (entry.failAt !== null && next >= entry.failAt) {
      runtime.delete(task.id);
      dispatch({ type: "FAIL", id: task.id, error: randomError() });
      return;
    }

    if (next >= 100) {
      runtime.delete(task.id);
      dispatch({ type: "COMPLETE", id: task.id });
      return;
    }

    const etaMs = Math.round((targetMs * (100 - next)) / 100);
    dispatch({ type: "PROGRESS", id: task.id, progress: next, etaMs });
  }

  function tick(): void {
    const { tasks } = getState();

    const runningTasks = tasks.filter((task) => task.status === "running");

    // 1) Свободный слот + есть queued — поднять следующую FIFO.
    if (runningTasks.length < MAX_CONCURRENT) {
      const next = pickNextQueued(tasks);
      if (next) dispatch({ type: "START_TASK", id: next.id });
    }

    // 2) Продвинуть прогресс каждой running (отменённые сюда не попадают —
    //    cancel замораживает: на следующем тике задача уже не running).
    for (const task of runningTasks) {
      advance(task);
    }

    // 3) Прибрать рантайм задач, которые больше не выполняются (cancel/remove и т.п.).
    const liveIds = new Set(runningTasks.map((task) => task.id));
    for (const id of runtime.keys()) {
      if (!liveIds.has(id)) runtime.delete(id);
    }

    scheduleNext();
  }

  return {
    start() {
      if (running) return; // не плодить циклы (StrictMode / повторный start)
      running = true;
      scheduleNext();
    },
    stop() {
      running = false;
      if (timer !== null) {
        clearTimeout(timer);
        timer = null;
      }
      runtime.clear();
    },
  };
}
