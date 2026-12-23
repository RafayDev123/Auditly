import { scoreStatus, cn } from "@/lib/utils";

function ringColor(score: number) {
  const status = scoreStatus(score);
  if (status === "healthy") return "#10b981";
  if (status === "good") return "#0ea5e9";
  if (status === "needs-improvement") return "#f59e0b";
  return "#f43f5e";
}

export function scoreLabel(score: number) {
  const status = scoreStatus(score);
  if (status === "healthy") return "Healthy";
  if (status === "good") return "Good";
  if (status === "needs-improvement") return "Needs improvement";
  return "Critical";
}

export function ScoreRing({
  score,
  size = 144,
  className,
}: {
  score: number | null;
  size?: number;
  className?: string;
}) {
  const value = score === null ? 0 : Math.max(0, Math.min(100, Math.round(score)));
  const radius = 42;
  const stroke = 8;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (value / 100) * circumference;

  return (
    <div
      className={cn("relative shrink-0", className)}
      style={{ width: size, height: size }}
      role="img"
      aria-label={score === null ? "No overall score yet" : `Overall score ${value} out of 100, ${scoreLabel(value)}`}
    >
      <svg className="h-full w-full -rotate-90" viewBox="0 0 100 100" aria-hidden>
        <circle cx="50" cy="50" r={radius} fill="none" stroke="var(--muted)" strokeWidth={stroke} />
        <circle
          cx="50"
          cy="50"
          r={radius}
          fill="none"
          stroke={score === null ? "var(--border)" : ringColor(value)}
          strokeWidth={stroke}
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          strokeLinecap="round"
          className="transition-[stroke-dashoffset] duration-700"
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <p className="mono text-4xl font-bold leading-none tracking-tight">{score === null ? "—" : value}</p>
        <p className="mt-1 text-[11px] font-medium uppercase tracking-wider text-[var(--muted-foreground)]">/ 100</p>
      </div>
    </div>
  );
}
