import { Search } from "lucide-react";
import type { GenType } from "@/entities/generation-task";
import { Chip } from "@/shared/ui/era/Chip";
import { Input } from "@/shared/ui/input";
import { SegmentedItem, SegmentedToolbar } from "@/shared/ui/era/SegmentedToolbar";
import { cn } from "@/shared/lib/utils";
import type { SortKey, StatusFilter } from "../model/types";

const STATUS_CHIPS: { value: StatusFilter; label: string }[] = [
  { value: "all", label: "Все" },
  { value: "queued", label: "В очереди" },
  { value: "running", label: "Идёт" },
  { value: "done", label: "Готово" },
  { value: "failed", label: "Ошибка" },
];

const TYPE_CHIPS: { value: GenType | "all"; label: string }[] = [
  { value: "all", label: "Все" },
  { value: "text", label: "Текст" },
  { value: "image", label: "Изображение" },
  { value: "video", label: "Видео" },
  { value: "audio", label: "Аудио" },
];

interface QueueToolbarProps {
  statusFilter: StatusFilter;
  onStatusFilter: (value: StatusFilter) => void;
  typeFilter?: GenType | "all";
  onTypeFilter?: (value: GenType | "all") => void;
  sort: SortKey;
  onSort: (value: SortKey) => void;
  /** Контролируемое значение поиска. Debounce — в обёртке/виджете (M7), не здесь. */
  search: string;
  onSearch: (value: string) => void;
  className?: string;
}

/** Тулбар: чипы-фильтры (статус + опц. тип), сортировка, поиск по промпту. */
export function QueueToolbar({
  statusFilter,
  onStatusFilter,
  typeFilter,
  onTypeFilter,
  sort,
  onSort,
  search,
  onSearch,
  className,
}: QueueToolbarProps) {
  return (
    <div className={cn("flex flex-col gap-3", className)}>
      {/* Статус-чипы — на mobile горизонтальный скролл */}
      <div
        role="group"
        aria-label="Фильтр по статусу"
        className="flex items-center gap-2 overflow-x-auto no-scrollbar"
      >
        {STATUS_CHIPS.map((chip) => (
          <Chip
            key={chip.value}
            active={statusFilter === chip.value}
            aria-pressed={statusFilter === chip.value}
            onClick={() => onStatusFilter(chip.value)}
            className="shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
          >
            {chip.label}
          </Chip>
        ))}
      </div>

      {/* Бонус: фильтр по типу, если переданы колбэк и значение */}
      {onTypeFilter && typeFilter !== undefined && (
        <div
          role="group"
          aria-label="Фильтр по типу"
          className="flex items-center gap-2 overflow-x-auto no-scrollbar"
        >
          {TYPE_CHIPS.map((chip) => (
            <Chip
              key={chip.value}
              active={typeFilter === chip.value}
              aria-pressed={typeFilter === chip.value}
              onClick={() => onTypeFilter(chip.value)}
              className="shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
            >
              {chip.label}
            </Chip>
          ))}
        </div>
      )}

      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        {/* Поиск */}
        <div className="relative w-full sm:max-w-xs">
          <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            value={search}
            onChange={(event) => onSearch(event.target.value)}
            placeholder="Поиск по промпту…"
            className="pl-9"
            aria-label="Поиск по промпту"
          />
        </div>

        {/* Сортировка */}
        <SegmentedToolbar role="group" aria-label="Сортировка" className="self-start sm:self-auto">
          <SegmentedItem
            label="Сначала новые"
            active={sort === "newest"}
            aria-pressed={sort === "newest"}
            trailing={null}
            onClick={() => onSort("newest")}
          />
          <SegmentedItem
            label="Сначала старые"
            active={sort === "oldest"}
            aria-pressed={sort === "oldest"}
            trailing={null}
            onClick={() => onSort("oldest")}
          />
        </SegmentedToolbar>
      </div>
    </div>
  );
}
