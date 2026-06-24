import { Download, MoreHorizontal, RotateCcw, Trash2, X } from "lucide-react";
import type { GenerationTask } from "@/entities/generation-task";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/shared/ui/alert-dialog";
import { Button } from "@/shared/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/shared/ui/dropdown-menu";
import { cn } from "@/shared/lib/utils";

/** Общий контракт для отображения одной задачи (TaskActions / TaskRow / TaskCard). */
export interface TaskItemProps {
  task: GenerationTask;
  onCancel: (id: string) => void;
  onRetry: (id: string) => void;
  onRemove: (id: string) => void;
  onDownload: (id: string) => void;
}

interface TaskActionsProps extends TaskItemProps {
  className?: string;
}

/** Кнопки действий строго по статусу + меню «…» с удалением. */
export function TaskActions({ task, onCancel, onRetry, onRemove, onDownload, className }: TaskActionsProps) {
  const { id, status } = task;

  return (
    <div className={cn("flex items-center gap-1", className)}>
      {status === "queued" && (
        <Button variant="ghost" size="sm" onClick={() => onCancel(id)}>
          <X />
          Отмена
        </Button>
      )}

      {status === "running" && (
        <AlertDialog>
          <AlertDialogTrigger asChild>
            <Button variant="ghost" size="sm">
              <X />
              Отмена
            </Button>
          </AlertDialogTrigger>
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>Отменить генерацию?</AlertDialogTitle>
              <AlertDialogDescription>
                Прогресс будет потерян. Это действие нельзя отменить.
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel>Не отменять</AlertDialogCancel>
              <AlertDialogAction onClick={() => onCancel(id)}>Отменить генерацию</AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      )}

      {(status === "failed" || status === "canceled") && (
        <Button variant="ghost" size="sm" onClick={() => onRetry(id)}>
          <RotateCcw />
          Повторить
        </Button>
      )}

      {status === "done" && (
        <Button variant="ghost" size="sm" onClick={() => onDownload(id)}>
          <Download />
          Скачать
        </Button>
      )}

      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button variant="quiet" size="icon" className="h-8 w-8" aria-label="Действия">
            <MoreHorizontal />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end">
          <DropdownMenuItem
            onClick={() => onRemove(id)}
            className="text-destructive focus:text-destructive"
          >
            <Trash2 />
            Удалить
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    </div>
  );
}
