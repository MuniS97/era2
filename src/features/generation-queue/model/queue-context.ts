import { createContext } from "react";
import type { GenType, GenerationTask } from "@/entities/generation-task";
import type { QueueState, SortKey, StatusFilter } from "./types";

/** Данные для создания новой задачи (остальное движок/провайдер проставят сами). */
export interface AddTaskInput {
  type: GenType;
  prompt: string;
  modelId: string;
  modelName: string;
  credits: number;
  previewUrl?: string;
}

export interface QueueContextValue {
  state: QueueState;
  addTask: (input: AddTaskInput) => void;
  cancel: (id: string) => void;
  retry: (id: string) => void;
  remove: (id: string) => void;
  clearDone: () => void;
  undo: () => void;
  canUndo: boolean;
  setStatusFilter: (value: StatusFilter) => void;
  setTypeFilter: (value: GenType | "all") => void;
  setSort: (value: SortKey) => void;
  setSearch: (value: string) => void;
}

export const QueueContext = createContext<QueueContextValue | null>(null);

/** Снапшот для undo использует список задач. */
export type TasksSnapshot = GenerationTask[];
