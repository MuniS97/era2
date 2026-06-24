import type { GenType } from "@/entities/generation-task";

/** Одновременно в статусе running — не больше двух. */
export const MAX_CONCURRENT = 2;

/** Диапазон интервала тика прогресса, мс (шаг планируется случайно в этих границах). */
export const TICK_MIN_MS = 400;
export const TICK_MAX_MS = 700;
export const TICK_AVG_MS = (TICK_MIN_MS + TICK_MAX_MS) / 2;

/** Вероятность сбоя задачи за весь прогон (~15% задач уходят в failed). */
export const FAIL_PROBABILITY = 0.15;

/** Набор сообщений об ошибке для FAIL. */
export const ERROR_MESSAGES = [
  "Недостаточно кредитов",
  "Превышено время ожидания",
  "Модель временно недоступна",
] as const;

/**
 * Ожидаемая суммарная длительность генерации по типу, мс.
 * text/image — быстрее, video/audio — заметно дольше.
 * Размер шага прогресса вычисляется как доля от этой длительности.
 */
export const DURATION_BY_TYPE: Record<GenType, number> = {
  text: 5_000,
  image: 7_000,
  video: 16_000,
  audio: 13_000,
};

/** Эмуляция загрузки сида. */
export const INIT_DELAY_MS = 600;
export const INIT_ERROR_PROBABILITY = 0.1;

/** Персистентность. Ключ с префиксом era2_ (как era2_auth). */
export const PERSIST_KEY = "era2_queue";
/** Дебаунс записи в localStorage, чтобы не писать на каждый тик прогресса. */
export const PERSIST_DEBOUNCE_MS = 700;

export function randomTickDelay(): number {
  return TICK_MIN_MS + Math.random() * (TICK_MAX_MS - TICK_MIN_MS);
}

export function randomError(): string {
  return ERROR_MESSAGES[Math.floor(Math.random() * ERROR_MESSAGES.length)];
}
