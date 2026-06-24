import type { TaskStatus } from "@/entities/generation-task";
import { cn } from "@/shared/lib/utils";

interface StatusConfig {
  label: string;
  classes: string;
}

/** ru-лейблы и токен-цвета по статусу задачи. Цвета — только через семантические токены. */
const STATUS_CONFIG: Record<TaskStatus, StatusConfig> = {
  queued: { label: "В очереди", classes: "bg-muted text-muted-foreground border-border" },
  running: { label: "Идёт", classes: "bg-primary/15 text-primary border-primary/30" },
  done: { label: "Готово", classes: "bg-success/15 text-success border-success/30" },
  failed: { label: "Ошибка", classes: "bg-destructive/15 text-destructive border-destructive/30" },
  canceled: { label: "Отменено", classes: "bg-muted/40 text-muted-foreground/70 border-border" },
};

interface StatusBadgeProps {
  status: TaskStatus;
  className?: string;
}

/**
 * Feature-local бейдж статуса очереди (era/StatusBadge покрывает только new|top|beta|soon|pro).
 * Стиль-база как у era/StatusBadge: mono-пилюля ~10px uppercase.
 */
export function StatusBadge({ status, className }: StatusBadgeProps) {
  const config = STATUS_CONFIG[status];
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 px-2 py-0.5 rounded-full border",
        "font-mono text-[10px] font-bold uppercase tracking-[0.14em] leading-none",
        config.classes,
        className,
      )}
    >
      {status === "running" && (
        <span className="size-1.5 rounded-full bg-primary animate-pulse-dot" aria-hidden />
      )}
      {config.label}
    </span>
  );
}
