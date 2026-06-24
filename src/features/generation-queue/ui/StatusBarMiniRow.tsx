import { ModelGlyph } from "@/shared/ui/era/ModelGlyph";
import type { GenerationTask } from "@/entities/generation-task";
import { ProgressBar } from "./ProgressBar";

interface StatusBarMiniRowProps {
  task: GenerationTask;
}

/** Строка мини-списка в раскрытом баре: глиф + короткий промпт + мини-прогресс/%. */
export function StatusBarMiniRow({ task }: StatusBarMiniRowProps) {
  return (
    <div className="flex items-center gap-2.5">
      <ModelGlyph name={task.modelName} size={28} className="shrink-0" />
      <div className="min-w-0 flex-1">
        <p className="truncate text-xs text-foreground">{task.prompt}</p>
        <ProgressBar value={task.progress} status={task.status} showLabel className="mt-1" />
      </div>
    </div>
  );
}
