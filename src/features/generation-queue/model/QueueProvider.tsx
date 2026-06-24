import { useCallback, useEffect, useReducer, useRef, useState } from "react";
import type { ReactNode } from "react";
import { QUEUE_SEED } from "@/entities/generation-task";
import type { GenType, GenerationTask } from "@/entities/generation-task";
import { INIT_DELAY_MS, INIT_ERROR_PROBABILITY, PERSIST_DEBOUNCE_MS, PERSIST_KEY } from "./config";
import { QueueContext } from "./queue-context";
import type { AddTaskInput, QueueContextValue } from "./queue-context";
import { createQueueEngine } from "./queueEngine";
import { queueReducer } from "./queueReducer";
import type { SortKey, StatusFilter } from "./types";
import { initialQueueState } from "./types";

/** Прочитать сохранённый датасет; running → queued (таймеры не переживают перезагрузку). */
function loadPersisted(): GenerationTask[] | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.localStorage.getItem(PERSIST_KEY);
    if (!raw) return null;
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return null;
    return (parsed as GenerationTask[]).map((task) =>
      task.status === "running"
        ? {
            ...task,
            status: "queued",
            progress: 0,
            startedAt: undefined,
            finishedAt: undefined,
            durationMs: undefined,
            etaMs: undefined,
          }
        : task,
    );
  } catch {
    return null;
  }
}

export function QueueProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(queueReducer, initialQueueState);

  // Всегда свежий снапшот для движка (без пересоздания инстанса).
  const stateRef = useRef(state);
  stateRef.current = state;

  // Снапшот для undo (последнее удаление/очистка).
  const undoSnapshot = useRef<GenerationTask[] | null>(null);
  const [canUndo, setCanUndo] = useState(false);

  // ── Инициализация: эмуляция загрузки сида (StrictMode-safe через cancelled) ──
  useEffect(() => {
    let cancelled = false;
    dispatch({ type: "INIT_START" });
    const timer = setTimeout(() => {
      if (cancelled) return;
      if (Math.random() < INIT_ERROR_PROBABILITY) {
        dispatch({ type: "INIT_ERROR" });
        return;
      }
      const restored = loadPersisted();
      dispatch({ type: "INIT_SUCCESS", tasks: restored ?? QUEUE_SEED });
    }, INIT_DELAY_MS);

    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, []);

  // ── Движок: один инстанс, start на маунте, stop на размонтировании ──
  useEffect(() => {
    const engine = createQueueEngine(dispatch, () => stateRef.current);
    engine.start();
    return () => engine.stop();
  }, []);

  // ── Персистентность с дебаунсом (не пишем на каждый тик прогресса) ──
  useEffect(() => {
    if (state.phase !== "ready") return;
    const timer = setTimeout(() => {
      try {
        window.localStorage.setItem(PERSIST_KEY, JSON.stringify(state.tasks));
      } catch {
        /* квота/приватный режим — молча игнорируем */
      }
    }, PERSIST_DEBOUNCE_MS);
    return () => clearTimeout(timer);
  }, [state.tasks, state.phase]);

  const rememberForUndo = useCallback(() => {
    undoSnapshot.current = stateRef.current.tasks;
    setCanUndo(true);
  }, []);

  const addTask = useCallback((input: AddTaskInput) => {
    const task: GenerationTask = {
      id: `task-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
      type: input.type,
      prompt: input.prompt,
      modelId: input.modelId,
      modelName: input.modelName,
      status: "queued",
      progress: 0,
      createdAt: Date.now(),
      credits: input.credits,
      previewUrl: input.previewUrl,
    };
    dispatch({ type: "ADD_TASK", task });
  }, []);

  const cancel = useCallback((id: string) => dispatch({ type: "CANCEL", id }), []);
  const retry = useCallback((id: string) => dispatch({ type: "RETRY", id }), []);

  const remove = useCallback(
    (id: string) => {
      rememberForUndo();
      dispatch({ type: "REMOVE", id });
    },
    [rememberForUndo],
  );

  const clearDone = useCallback(() => {
    rememberForUndo();
    dispatch({ type: "CLEAR_DONE" });
  }, [rememberForUndo]);

  const undo = useCallback(() => {
    if (!undoSnapshot.current) return;
    dispatch({ type: "RESTORE_TASKS", tasks: undoSnapshot.current });
    undoSnapshot.current = null;
    setCanUndo(false);
  }, []);

  const setStatusFilter = useCallback((value: StatusFilter) => dispatch({ type: "SET_STATUS_FILTER", value }), []);
  const setTypeFilter = useCallback((value: GenType | "all") => dispatch({ type: "SET_TYPE_FILTER", value }), []);
  const setSort = useCallback((value: SortKey) => dispatch({ type: "SET_SORT", value }), []);
  const setSearch = useCallback((value: string) => dispatch({ type: "SET_SEARCH", value }), []);

  const value: QueueContextValue = {
    state,
    addTask,
    cancel,
    retry,
    remove,
    clearDone,
    undo,
    canUndo,
    setStatusFilter,
    setTypeFilter,
    setSort,
    setSearch,
  };

  return <QueueContext.Provider value={value}>{children}</QueueContext.Provider>;
}
