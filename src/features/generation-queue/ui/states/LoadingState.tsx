import { Skeleton } from "@/shared/ui/skeleton";

interface LoadingStateProps {
  /** Сколько строк-скелетонов показать. */
  rows?: number;
}

/** Скелетоны в форме TaskRow — чтобы лэйаут не прыгал при загрузке. */
export function LoadingState({ rows = 6 }: LoadingStateProps) {
  return (
    <div className="flex flex-col gap-3" aria-busy="true" aria-live="polite">
      {Array.from({ length: rows }).map((_, index) => (
        <div
          key={index}
          className="flex items-start gap-3 rounded-lg border border-border bg-card p-3"
        >
          <Skeleton className="size-11 shrink-0 rounded-md" />
          <div className="min-w-0 flex-1 space-y-2">
            <Skeleton className="h-4 w-3/4" />
            <Skeleton className="h-3 w-1/3" />
          </div>
          <div className="flex flex-col items-end gap-2 shrink-0">
            <Skeleton className="h-5 w-16 rounded-full" />
            <Skeleton className="h-7 w-20 rounded-full" />
          </div>
        </div>
      ))}
    </div>
  );
}
