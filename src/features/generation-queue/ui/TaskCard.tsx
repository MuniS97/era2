import { ProgressBar } from "./ProgressBar";
import { StatusBadge } from "./StatusBadge";
import { TaskActions, type TaskItemProps } from "./TaskActions";
import { TaskMeta, TaskThumb } from "./TaskRow";

/** Mobile — вертикальная карточка задачи (тот же контент, перекомпонован в стек). */
export function TaskCard(props: TaskItemProps) {
  const { task } = props;

  return (
    <div className="flex w-full flex-col gap-3 rounded-xl border border-border bg-card p-4">
      <div className="flex items-start justify-between gap-3">
        <TaskThumb task={task} />
        <StatusBadge status={task.status} />
      </div>

      <p className="text-sm text-foreground line-clamp-3">{task.prompt}</p>

      {task.status === "running" && (
        <ProgressBar value={task.progress} status={task.status} showLabel />
      )}

      {task.status === "failed" && task.error && (
        <p className="text-sm text-destructive">{task.error}</p>
      )}

      <TaskMeta task={task} />

      <div className="flex items-center justify-end border-t border-border pt-2">
        <TaskActions {...props} />
      </div>
    </div>
  );
}
