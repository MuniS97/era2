import { useMemo, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { ChevronDown, ListChecks } from "lucide-react";
import type { GenerationTask } from "@/entities/generation-task";
import { ModelGlyph } from "@/shared/ui/era/ModelGlyph";
import { Link, useLocation, useNavigate } from "@/shared/routing";
import { cn } from "@/shared/lib/utils";
import { ProgressBar } from "./ProgressBar";
import { StatusBarMiniRow } from "./StatusBarMiniRow";
import { useQueue } from "../model/useQueue";

const MINI_LIMIT = 3;

/**
 * Глобальный плавающий индикатор генераций («менеджер загрузок»).
 * Читает ТОТ ЖЕ QueueProvider, что и страница /queue — единый источник правды.
 * Виден поверх любого экрана, пока есть активные задачи.
 */
export function GenerationStatusBar() {
  const { state, derived } = useQueue();
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const [collapsed, setCollapsed] = useState(false);
  const reduce = useReducedMotion();

  const activeCount = derived.activeCount;
  const avg = derived.averageProgress; // уже округлён селектором
  const hasRunning = derived.counts.running > 0;

  // Активные: running (приоритет) → queued (FIFO). Стабильный порядок по createdAt — без дёрганья.
  const activeTasks = useMemo(() => {
    const byCreated = (a: GenerationTask, b: GenerationTask) => a.createdAt - b.createdAt;
    const running = state.tasks.filter((t) => t.status === "running").sort(byCreated);
    const queued = state.tasks.filter((t) => t.status === "queued").sort(byCreated);
    return [...running, ...queued];
  }, [state.tasks]);

  // На самой странице очереди бар скрываем — чтобы не дублировать экран (см. README M9).
  const visible = activeCount > 0 && pathname !== "/queue";

  const goToQueue = () => navigate("/queue");

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          key="generation-status-bar"
          initial={reduce ? { opacity: 0 } : { opacity: 0, y: 24 }}
          animate={reduce ? { opacity: 1 } : { opacity: 1, y: 0 }}
          exit={reduce ? { opacity: 0 } : { opacity: 0, y: 24 }}
          transition={{ duration: 0.25, ease: "easeOut" }}
          className={cn(
            // mobile — полноширинная панель снизу с safe-area
            "fixed inset-x-0 bottom-0 z-50 pb-[env(safe-area-inset-bottom)]",
            // desktop/tablet — прибито снизу-справа, фикс. ширина (z-50 < CornerPromo z-60 < тосты)
            "sm:inset-x-auto sm:bottom-6 sm:right-6 sm:w-[340px] sm:pb-0",
          )}
        >
          <div className={cn(hasRunning ? "glow-border-active" : "glow-border-idle")}>
            <div className="overflow-hidden rounded-t-2xl border border-border bg-card shadow-[0_20px_60px_-20px_rgba(0,0,0,0.45)] sm:rounded-[20px]">
              {collapsed ? (
                <CollapsedPill activeCount={activeCount} avg={avg} onExpand={() => setCollapsed(false)} />
              ) : activeCount === 1 ? (
                <CompactCard task={activeTasks[0]} onOpen={goToQueue} />
              ) : (
                <ExpandedCard
                  tasks={activeTasks.slice(0, MINI_LIMIT)}
                  activeCount={activeCount}
                  avg={avg}
                  onCollapse={() => setCollapsed(true)}
                />
              )}
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

/* ── Свёрнутый режим: пилюля ─────────────────────────────────────────── */
function CollapsedPill({
  activeCount,
  avg,
  onExpand,
}: {
  activeCount: number;
  avg: number;
  onExpand: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onExpand}
      className="flex w-full items-center gap-2 px-4 py-3 text-left transition-colors hover:bg-muted/40"
    >
      <span className="size-2 rounded-full bg-primary animate-pulse-dot" aria-hidden />
      <span className="text-sm font-medium text-foreground">
        {activeCount} {pluralGenerations(activeCount)}
      </span>
      <span className="font-mono tabular-nums text-sm text-muted-foreground">· {avg}%</span>
      <ChevronDown className="ml-auto size-4 rotate-180 text-muted-foreground" />
    </button>
  );
}

/* ── 1 активная: компактная карточка ─────────────────────────────────── */
function CompactCard({ task, onOpen }: { task: GenerationTask; onOpen: () => void }) {
  return (
    <button
      type="button"
      onClick={onOpen}
      className="flex w-full items-center gap-3 px-4 py-3 text-left transition-colors hover:bg-muted/40"
    >
      <ModelGlyph name={task.modelName} size={36} className="shrink-0" />
      <div className="min-w-0 flex-1">
        <div className="flex items-center gap-1.5">
          <span className="size-1.5 rounded-full bg-primary animate-pulse-dot" aria-hidden />
          <span className="truncate text-sm font-medium text-foreground">{task.modelName}</span>
        </div>
        <ProgressBar value={task.progress} status={task.status} showLabel className="mt-1.5" />
      </div>
    </button>
  );
}

/* ── ≥2 активных: раскрытый виджет ───────────────────────────────────── */
function ExpandedCard({
  tasks,
  activeCount,
  avg,
  onCollapse,
}: {
  tasks: GenerationTask[];
  activeCount: number;
  avg: number;
  onCollapse: () => void;
}) {
  return (
    <div className="flex flex-col">
      <div className="flex items-center gap-2 px-4 pt-3 pb-2">
        <span className="size-1.5 rounded-full bg-primary animate-pulse-dot" aria-hidden />
        <h3 className="text-sm font-semibold text-foreground">
          Генерации идут · <span className="font-mono tabular-nums">{activeCount}</span> активны ·{" "}
          <span className="font-mono tabular-nums">{avg}%</span>
        </h3>
        <button
          type="button"
          onClick={onCollapse}
          aria-label="Свернуть"
          className="ml-auto inline-flex size-7 items-center justify-center rounded-full text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground"
        >
          <ChevronDown className="size-4" />
        </button>
      </div>

      <div className="flex flex-col gap-2.5 px-4 pb-3">
        {tasks.map((task) => (
          <StatusBarMiniRow key={task.id} task={task} />
        ))}
      </div>

      <Link
        to="/queue"
        className="flex items-center justify-center gap-1.5 border-t border-border px-4 py-2.5 text-sm font-medium text-primary transition-colors hover:bg-muted/40"
      >
        <ListChecks className="size-4" />
        Открыть очередь →
      </Link>
    </div>
  );
}

/** ru-плюрализация для «генерация / генерации / генераций». */
function pluralGenerations(n: number): string {
  const mod10 = n % 10;
  const mod100 = n % 100;
  if (mod10 === 1 && mod100 !== 11) return "генерация";
  if (mod10 >= 2 && mod10 <= 4 && (mod100 < 10 || mod100 >= 20)) return "генерации";
  return "генераций";
}
