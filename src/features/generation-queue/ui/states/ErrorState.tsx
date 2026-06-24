import { AlertTriangle } from "lucide-react";
import { Button } from "@/shared/ui/button";

interface ErrorStateProps {
  onRetry: () => void;
}

/** Ошибка загрузки очереди с возможностью реинициализации. */
export function ErrorState({ onRetry }: ErrorStateProps) {
  return (
    <div className="flex flex-col items-center justify-center gap-3 rounded-lg border border-destructive/30 bg-destructive/5 px-6 py-14 text-center">
      <span className="inline-flex size-12 items-center justify-center rounded-full bg-destructive/15 text-destructive">
        <AlertTriangle className="size-6" />
      </span>
      <div className="space-y-1">
        <h3 className="text-base font-semibold text-foreground">Не удалось загрузить очередь</h3>
        <p className="max-w-sm text-sm text-muted-foreground">
          Что-то пошло не так при загрузке списка генераций. Попробуйте ещё раз.
        </p>
      </div>
      <Button variant="ghost" size="sm" onClick={onRetry}>
        Повторить
      </Button>
    </div>
  );
}
