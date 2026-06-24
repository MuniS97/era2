import { cn } from "@/shared/lib/utils";
import type { QueueCounts } from "../model/selectors";

interface StatCard {
  key: keyof QueueCounts;
  label: string;
  accent: string;
}

const CARDS: StatCard[] = [
  { key: "queued", label: "В очереди", accent: "text-muted-foreground" },
  { key: "running", label: "Идёт", accent: "text-primary" },
  { key: "done", label: "Готово", accent: "text-success" },
  { key: "failed", label: "Ошибка", accent: "text-destructive" },
];

interface QueueStatsProps {
  counts: QueueCounts;
  className?: string;
}

/** 4 счётчика статусов. Значения приходят из селектора (реактивны). */
export function QueueStats({ counts, className }: QueueStatsProps) {
  return (
    <div className={cn("grid grid-cols-2 gap-3 min-[481px]:grid-cols-4", className)}>
      {CARDS.map((card) => (
        <div key={card.key} className="rounded-lg border border-border bg-card p-3">
          <div className={cn("font-mono tabular-nums text-2xl font-semibold leading-none", card.accent)}>
            {counts[card.key]}
          </div>
          <div className="mt-1.5 text-xs text-muted-foreground">{card.label}</div>
        </div>
      ))}
    </div>
  );
}
