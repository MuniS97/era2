import { Inbox, SearchX } from "lucide-react";
import { Button } from "@/shared/ui/button";

interface EmptyStateProps {
  reason: "no-tasks" | "no-results";
  onReset?: () => void;
}

/** Осмысленные пустые состояния: нет задач вовсе либо ничего не нашлось по фильтрам. */
export function EmptyState({ reason, onReset }: EmptyStateProps) {
  const isNoTasks = reason === "no-tasks";
  const Icon = isNoTasks ? Inbox : SearchX;

  return (
    <div className="flex flex-col items-center justify-center gap-3 rounded-lg border border-dashed border-border bg-card/50 px-6 py-14 text-center">
      <span className="inline-flex size-12 items-center justify-center rounded-full bg-muted text-muted-foreground">
        <Icon className="size-6" />
      </span>
      <div className="space-y-1">
        <h3 className="text-base font-semibold text-foreground">
          {isNoTasks ? "Пока нет генераций" : "Ничего не найдено"}
        </h3>
        <p className="max-w-sm text-sm text-muted-foreground">
          {isNoTasks
            ? "Запустите первую генерацию — задачи появятся здесь и будут обновляться в реальном времени."
            : "Попробуйте изменить запрос или сбросить фильтры."}
        </p>
      </div>
      {!isNoTasks && onReset && (
        <Button variant="ghost" size="sm" onClick={onReset}>
          Сбросить фильтры
        </Button>
      )}
    </div>
  );
}
