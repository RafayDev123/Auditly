import { cn } from "@/lib/utils";

export function scoreColorClass(score: number) {
  if (score >= 90) return "bg-emerald-500";
  if (score >= 75) return "bg-sky-500";
  if (score >= 50) return "bg-amber-500";
  return "bg-rose-500";
}

export function scoreTextClass(score: number) {
  if (score >= 90) return "text-emerald-600 dark:text-emerald-400";
  if (score >= 75) return "text-sky-600 dark:text-sky-400";
  if (score >= 50) return "text-amber-600 dark:text-amber-400";
  return "text-rose-600 dark:text-rose-400";
}

export function ScoreBar({ label, score }: { label: string; score: number | null }) {
  const clamped = score === null ? 0 : Math.max(0, Math.min(100, Math.round(score)));
  return (
    <div className="space-y-1.5">
      <div className="flex items-center justify-between gap-3 text-sm">
        <span className="min-w-0 truncate text-[var(--muted-foreground)]">{label}</span>
        <span className={cn("mono font-semibold", score === null ? "text-[var(--muted-foreground)]" : scoreTextClass(clamped))}>
          {score === null ? "—" : clamped}
        </span>
      </div>
      <div
        className="h-2 w-full overflow-hidden rounded-full bg-[var(--muted)]"
        role="progressbar"
        aria-label={label}
        aria-valuenow={score === null ? undefined : clamped}
        aria-valuemin={0}
        aria-valuemax={100}
      >
        <div
          className={cn("h-full rounded-full transition-[width] duration-500", scoreColorClass(clamped))}
          style={{ width: `${clamped}%` }}
        />
      </div>
    </div>
  );
}
