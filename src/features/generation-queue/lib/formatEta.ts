/** Чистые форматтеры времени для очереди (без React). Локаль ru. */

const SECOND = 1_000;
const MINUTE = 60 * SECOND;
const HOUR = 60 * MINUTE;

function splitMinSec(ms: number): { min: number; sec: number } {
  const totalSec = Math.max(0, Math.round(ms / SECOND));
  return { min: Math.floor(totalSec / 60), sec: totalSec % 60 };
}

/** Оценка остатка для running: "~5 сек", "~1 мин 20 сек". */
export function formatEta(ms: number): string {
  if (!Number.isFinite(ms) || ms <= 0) return "~0 сек";
  const { min, sec } = splitMinSec(ms);
  if (min === 0) return `~${sec} сек`;
  if (sec === 0) return `~${min} мин`;
  return `~${min} мин ${sec} сек`;
}

/** Фактическая длительность для done: "12 сек", "2 мин 5 сек". */
export function formatDuration(ms: number): string {
  if (!Number.isFinite(ms) || ms <= 0) return "0 сек";
  const { min, sec } = splitMinSec(ms);
  if (min === 0) return `${sec} сек`;
  if (sec === 0) return `${min} мин`;
  return `${min} мин ${sec} сек`;
}

/** Относительное время от createdAt: "только что", "3 мин назад", "2 ч назад", "5 дн назад". */
export function formatRelativeTime(ts: number): string {
  const diff = Date.now() - ts;
  if (!Number.isFinite(diff) || diff < 45 * SECOND) return "только что";
  if (diff < HOUR) {
    const min = Math.round(diff / MINUTE);
    return `${min} мин назад`;
  }
  if (diff < 24 * HOUR) {
    const hours = Math.round(diff / HOUR);
    return `${hours} ч назад`;
  }
  const days = Math.round(diff / (24 * HOUR));
  return `${days} дн назад`;
}
