import { ModelGlyph, CreditTag } from "@/shared/ui/era/ModelGlyph";
import { cn } from "@/shared/lib/utils";
import { formatDuration, formatEta } from "../lib/formatEta";
import { getTaskPreview } from "../lib/preview";
import { ProgressBar } from "./ProgressBar";
import { StatusBadge } from "./StatusBadge";
import { TaskActions, type TaskItemProps } from "./TaskActions";

/** Превью-миниатюра 44×44 (картинка / градиент / глиф модели). */
function TaskThumb({ task }: Pick<TaskItemProps, "task">) {
  const preview = getTaskPreview(task);
  const SIZE = 44;

  if (preview.kind === "image") {
    return (
      <img
        src={preview.url}
        alt=""
        loading="lazy"
        className="rounded-md object-cover shrink-0 border border-border"
        style={{ width: SIZE, height: SIZE }}
      />
    );
  }
  if (preview.kind === "gradient") {
    return (
      <div
        className="rounded-md shrink-0 border border-border"
        style={{ width: SIZE, height: SIZE, background: preview.gradient }}
        aria-hidden
      />
    );
  }
  return <ModelGlyph name={task.modelName} size={SIZE} />;
}

/** Мета-строка: пилюля модели + кредиты, ETA/длительность, позиция в очереди. */
function TaskMeta({ task }: Pick<TaskItemProps, "task">) {
  return (
    <div className="mt-1.5 flex items-center gap-2 flex-wrap text-xs text-muted-foreground">
      <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full bg-secondary text-foreground">
        {task.modelName}
        <CreditTag value={task.credits} />
      </span>

      {task.status === "running" && task.etaMs != null && (
        <span className="font-mono tabular-nums">{formatEta(task.etaMs)}</span>
      )}
      {task.status === "done" && task.durationMs != null && (
        <span className="font-mono tabular-nums">{formatDuration(task.durationMs)}</span>
      )}
      {task.status === "queued" && task.queuePosition != null && (
        <span className="font-mono tabular-nums">позиция {task.queuePosition}</span>
      )}
    </div>
  );
}

/** Desktop/tablet — горизонтальная строка задачи на card-поверхности. */
export function TaskRow(props: TaskItemProps) {
  const { task } = props;

  return (
    <div className="group flex items-start gap-3 rounded-lg border border-border bg-card p-3 transition-colors hover:bg-muted/40">
      <TaskThumb task={task} />

      <div className="min-w-0 flex-1">
        <p className="text-sm text-foreground line-clamp-2">{task.prompt}</p>

        {task.status === "running" && (
          <ProgressBar value={task.progress} status={task.status} showLabel className="mt-2" />
        )}

        {task.status === "failed" && task.error && (
          <p className="mt-1 text-sm text-destructive">{task.error}</p>
        )}

        <TaskMeta task={task} />
      </div>

      <div className="flex flex-col items-end gap-2 shrink-0">
        <StatusBadge status={task.status} />
        <TaskActions {...props} />
      </div>
    </div>
  );
}

export { TaskThumb, TaskMeta };
