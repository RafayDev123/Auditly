import type { ReactNode } from "react";
import Link from "next/link";
import { ArrowRight, Inbox } from "lucide-react";
import { scoreTextClass } from "@/components/ui/score-bar";
import { cn } from "@/lib/utils";

export function PageHeader({
  title,
  description,
  action,
}: {
  title: string;
  description?: string;
  action?: ReactNode;
}) {
  return (
    <header className="flex flex-wrap items-start justify-between gap-4">
      <div className="min-w-0">
        <h1 className="text-2xl font-bold tracking-tight sm:text-[28px]">{title}</h1>
        {description ? (
          <p className="mt-1 max-w-2xl text-sm leading-relaxed text-[var(--muted-foreground)]">{description}</p>
        ) : null}
      </div>
      {action ? <div className="shrink-0">{action}</div> : null}
    </header>
  );
}

export function NewAuditLink({ label = "New audit" }: { label?: string }) {
  return (
    <Link
      href="/audits/new"
      className="inline-flex min-h-11 items-center gap-2 rounded-[var(--radius-sm)] bg-gradient-to-r from-[var(--primary)] to-[#7c3aed] px-4 text-sm font-semibold text-white shadow-[0_6px_20px_rgba(79,70,229,0.35)] transition hover:brightness-110"
    >
      {label} <ArrowRight className="h-4 w-4" aria-hidden />
    </Link>
  );
}

export function EmptyState({
  title,
  description,
  action,
}: {
  title: string;
  description: string;
  action?: ReactNode;
}) {
  return (
    <div className="flex flex-col items-center px-4 py-12 text-center">
      <span className="grid h-14 w-14 place-items-center rounded-2xl bg-[var(--primary-soft)] text-[var(--primary)]">
        <Inbox className="h-6 w-6" aria-hidden />
      </span>
      <h2 className="mt-4 text-base font-semibold">{title}</h2>
      <p className="mt-1.5 max-w-sm text-sm leading-relaxed text-[var(--muted-foreground)]">{description}</p>
      {action ? <div className="mt-5">{action}</div> : null}
    </div>
  );
}

export function ScoreChip({ score, className }: { score: number | null; className?: string }) {
  if (score === null) {
    return <span className={cn("mono text-sm text-[var(--muted-foreground)]", className)}>—</span>;
  }
  const value = Math.max(0, Math.min(100, Math.round(score)));
  return (
    <span
      className={cn(
        "mono inline-flex min-w-11 items-center justify-center rounded-lg bg-[var(--muted)] px-2 py-1 text-sm font-bold",
        scoreTextClass(value),
        className,
      )}
    >
      {value}
    </span>
  );
}
