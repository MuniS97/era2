import type { GenerationTask, GenType, TaskStatus } from "@/entities/generation-task";

/** Фильтр по статусу: все либо конкретный статус задачи. */
export type StatusFilter = "all" | TaskStatus;

/** Ключ сортировки. "progress" — бонусный задел для сортировки активных. */
export type SortKey = "newest" | "oldest" | "progress";

export interface QueueState {
  tasks: GenerationTask[];
  phase: "loading" | "error" | "ready";
  filterStatus: StatusFilter;
  typeFilter: GenType | "all";
  sort: SortKey;
  search: string;
}

export type QueueAction =
  | { type: "INIT_START" }
  | { type: "INIT_SUCCESS"; tasks: GenerationTask[] }
  | { type: "INIT_ERROR" }
  | { type: "ADD_TASK"; task: GenerationTask }
  | { type: "START_TASK"; id: string }
  | { type: "PROGRESS"; id: string; progress: number; etaMs?: number }
  | { type: "COMPLETE"; id: string }
  | { type: "FAIL"; id: string; error: string }
  | { type: "CANCEL"; id: string }
  | { type: "RETRY"; id: string }
  | { type: "REMOVE"; id: string }
  | { type: "CLEAR_DONE" }
  | { type: "SET_STATUS_FILTER"; value: StatusFilter }
  | { type: "SET_TYPE_FILTER"; value: GenType | "all" }
  | { type: "SET_SORT"; value: SortKey }
  | { type: "SET_SEARCH"; value: string }
  | { type: "RESTORE_TASKS"; tasks: GenerationTask[] };

export const initialQueueState: QueueState = {
  tasks: [],
  phase: "loading",
  filterStatus: "all",
  typeFilter: "all",
  sort: "newest",
  search: "",
};
