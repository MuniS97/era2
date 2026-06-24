// Провайдер и хук
export { QueueProvider } from "./model/QueueProvider";
export type { QueueContextValue, AddTaskInput } from "./model/queue-context";
export { useQueue } from "./model/useQueue";
export type { QueueDerived, UseQueueResult } from "./model/useQueue";

// Типы состояния
export type { QueueState, QueueAction, StatusFilter, SortKey } from "./model/types";

// Селекторы (для случаев, когда нужен прямой доступ помимо derived)
export {
  selectCounts,
  selectActiveCount,
  selectAverageProgress,
  selectVisibleTasks,
  selectQueuePositions,
  pickNextQueued,
} from "./model/selectors";
export type { QueueCounts } from "./model/selectors";

// UI-примитивы
export { StatusBadge } from "./ui/StatusBadge";
export { ProgressBar } from "./ui/ProgressBar";

// Отображение задачи
export { TaskActions } from "./ui/TaskActions";
export type { TaskItemProps } from "./ui/TaskActions";
export { TaskRow } from "./ui/TaskRow";
export { TaskCard } from "./ui/TaskCard";

// Глобальный плавающий индикатор
export { GenerationStatusBar } from "./ui/GenerationStatusBar";

// Обвязка экрана
export { QueueStats } from "./ui/QueueStats";
export { QueueToolbar } from "./ui/QueueToolbar";
export { EmptyState } from "./ui/states/EmptyState";
export { LoadingState } from "./ui/states/LoadingState";
export { ErrorState } from "./ui/states/ErrorState";

// Форматтеры и превью
export { formatEta, formatDuration, formatRelativeTime } from "./lib/formatEta";
export { getTaskPreview } from "./lib/preview";
export type { TaskPreview } from "./lib/preview";
