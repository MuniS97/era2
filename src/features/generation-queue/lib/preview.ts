import { FileText, Music, type LucideIcon } from "lucide-react";
import { aiArt, aiVideo, gradientForType } from "@/entities/generation";
import type { GenerationTask } from "@/entities/generation-task";

export type TaskPreview =
  | { kind: "image"; url: string; aspect: "square" | "video" }
  | { kind: "gradient"; gradient: string; aspect: "square" | "video" }
  | { kind: "icon"; Icon: LucideIcon };

/** Детерминированный индекс по id — одна и та же задача всегда даёт одну заглушку. */
function indexFromId(id: string, length: number): number {
  if (length === 0) return 0;
  let hash = 0;
  for (let i = 0; i < id.length; i += 1) {
    hash = (hash * 31 + id.charCodeAt(i)) | 0;
  }
  return Math.abs(hash) % length;
}

/** Иконки типа для text/audio (картинки нет). */
const ICON_BY_TYPE: Partial<Record<GenerationTask["type"], LucideIcon>> = {
  text: FileText,
  audio: Music,
};

/**
 * Маппер превью задачи:
 *  - image/video → готовый previewUrl, иначе заглушка из @/entities/generation
 *    (aiArt — square, aiVideo — 16:9); при отсутствии картинки — тёплый градиент.
 *  - text/audio → иконка типа, без картинки.
 */
export function getTaskPreview(task: GenerationTask): TaskPreview {
  if (task.type === "image" || task.type === "video") {
    const aspect = task.type === "video" ? "video" : "square";
    const pool = task.type === "video" ? aiVideo : aiArt;
    const url = task.previewUrl ?? pool[indexFromId(task.id, pool.length)];
    if (url) return { kind: "image", url, aspect };
    return { kind: "gradient", gradient: gradientForType(task.type), aspect };
  }

  return { kind: "icon", Icon: ICON_BY_TYPE[task.type] ?? FileText };
}
