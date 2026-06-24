import { useContext, useMemo } from "react";
import type { GenerationTask } from "@/entities/generation-task";
import { QueueContext } from "./queue-context";
import type { QueueContextValue } from "./queue-context";
import {
  selectActiveCount,
  selectAverageProgress,
  selectCounts,
  selectVisibleTasks,
  type QueueCounts,
} from "./selectors";

export interface QueueDerived {
  counts: QueueCounts;
  activeCount: number;
  averageProgress: number;
  visibleTasks: GenerationTask[];
}

export interface UseQueueResult {
  state: QueueContextValue["state"];
  derived: QueueDerived;
  actions: Omit<QueueContextValue, "state">;
}

/**
 * Публичный хук доступа к очереди. Должен вызываться внутри <QueueProvider>.
 * Производные значения считаются селекторами через useMemo.
 */
export function useQueue(): UseQueueResult {
  const ctx = useContext(QueueContext);
  if (!ctx) {
    throw new Error("useQueue must be used within a <QueueProvider>");
  }

  const { state, ...actions } = ctx;

  const derived = useMemo<QueueDerived>(
    () => ({
      counts: selectCounts(state),
      activeCount: selectActiveCount(state),
      averageProgress: selectAverageProgress(state),
      visibleTasks: selectVisibleTasks(state),
    }),
    [state],
  );

  return { state, derived, actions };
}
