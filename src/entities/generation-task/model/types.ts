import type { ModelCategory } from "@/entities/ai-model";

/** Тип генерации совпадает с категорией модели каталога. */
export type GenType = ModelCategory;

/** Жизненный цикл задачи в очереди генераций. */
export type TaskStatus = "queued" | "running" | "done" | "failed" | "canceled";

export interface GenerationTask {
  id: string;
  type: GenType;
  /** Текст промпта (бывает длинным — UI обрезает). */
  prompt: string;
  /** id модели из @/entities/ai-model. */
  modelId: string;
  /** Отображаемое имя модели (для пилюли). */
  modelName: string;
  status: TaskStatus;
  /** Прогресс 0..100. */
  progress: number;
  /** Время постановки в очередь, ms — FIFO и сортировка. */
  createdAt: number;
  /** Время старта обработки, ms. */
  startedAt?: number;
  /** Время завершения (done/failed/canceled), ms. */
  finishedAt?: number;
  /** Оценка остатка для running, ms. */
  etaMs?: number;
  /** Фактическая длительность для done, ms. */
  durationMs?: number;
  /** Стоимость в кредитах. */
  credits: number;
  /** Текст ошибки для failed. */
  error?: string;
  /** Заглушка превью для image/video. */
  previewUrl?: string;
  /** Позиция в очереди — НЕ хранится, вычисляется селектором. */
  queuePosition?: number;
}
