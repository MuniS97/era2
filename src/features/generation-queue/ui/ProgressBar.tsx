import type { TaskStatus } from "@/entities/generation-task";
import { cn } from "@/shared/lib/utils";

interface ProgressBarProps {
  value: number;
  status?: TaskStatus;
  showLabel?: boolean;
  className?: string;
}

function clamp(value: number): number {
  if (!Number.isFinite(value)) return 0;
  if (value < 0) return 0;
  if (value > 100) return 100;
  return value;
}

/**
 * Тонкий прогресс-бар. Цвета только из токенов (primary / destructive / muted).
 * Анимация ширины ~300мс, под prefers-reduced-motion отключается (motion-reduce).
 */
export function ProgressBar({ value, status, showLabel = false, className }: ProgressBarProps) {
  const pct = clamp(value);
  const isFailed = status === "failed";

  return (
    <div className={cn("flex items-center gap-2", className)}>
      <div
        role="progressbar"
        aria-valuenow={Math.round(pct)}
        aria-valuemin={0}
        aria-valuemax={100}
        className="relative h-1.5 flex-1 overflow-hidden rounded-full bg-muted"
      >
        <div
          className={cn(
            "h-full rounded-full transition-[width] duration-300 ease-out motion-reduce:transition-none",
            isFailed ? "bg-destructive" : "bg-primary",
          )}
          style={{ width: `${pct}%` }}
        />
      </div>
      {showLabel && (
        <span className="font-mono tabular-nums text-xs text-muted-foreground shrink-0">
          {Math.round(pct)}%
        </span>
      )}
    </div>
  );
}
