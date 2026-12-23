import { eq, sql } from "drizzle-orm";
import Link from "next/link";
import { TrendingDown, TrendingUp } from "lucide-react";
import { db } from "@/db";
import { audits, websites } from "@/db/schema";
import { requireUser } from "@/lib/auth/server";
import { Card } from "@/components/ui/card";
import { EmptyState, NewAuditLink, PageHeader, ScoreChip } from "@/components/ui/page";
import { StatusBadge } from "@/components/ui/status-badge";
import { formatDateTime } from "@/lib/utils";
import { cn } from "@/lib/utils";

export default async function HistoryPage() {
  const user = await requireUser();
  const items = await db
    .select({
      id: audits.id,
      domain: websites.domain,
      status: audits.status,
      overallScore: audits.overallScore,
      createdAt: audits.createdAt,
    })
    .from(audits)
    .innerJoin(websites, eq(websites.id, audits.websiteId))
    .where(eq(audits.userId, user.userId))
    .orderBy(sql`${audits.createdAt} desc`)
    .limit(50);

  return (
    <div className="space-y-6">
      <PageHeader
        title="History"
        description="Score movement across every audit you have run, newest first."
        action={<NewAuditLink />}
      />

      <Card className="p-0 sm:p-0">
        {!items.length ? (
          <EmptyState
            title="No history yet"
            description="Run your first audit and its score will start your history timeline."
            action={<NewAuditLink label="Run your first audit" />}
          />
        ) : (
          <ul className="divide-y divide-[var(--border-subtle)] px-2 py-2">
            {items.map((item, index) => {
              const prev = items[index + 1];
              const delta =
                prev?.overallScore != null && item.overallScore != null
                  ? item.overallScore - prev.overallScore
                  : null;
              return (
                <li key={item.id}>
                  <Link
                    href={`/audits/${item.id}`}
                    className="flex min-h-11 flex-wrap items-center gap-3 rounded-[var(--radius-md)] px-3 py-3 transition hover:bg-[var(--surface-hover)]"
                  >
                    <ScoreChip score={item.overallScore} />
                    <span className="min-w-0 flex-1 basis-40">
                      <span className="block truncate text-sm font-semibold">{item.domain}</span>
                      <span className="block text-xs text-[var(--muted-foreground)]">
                        {formatDateTime(item.createdAt)}
                      </span>
                    </span>
                    {delta !== null && delta !== 0 ? (
                      <span
                        className={cn(
                          "inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-bold",
                          delta > 0
                            ? "bg-[color-mix(in_srgb,var(--success-foreground)_13%,transparent)] text-[var(--success-foreground)]"
                            : "bg-[color-mix(in_srgb,var(--danger-foreground)_13%,transparent)] text-[var(--danger-foreground)]",
                        )}
                        title="Change vs previous audit in this list"
                      >
                        {delta > 0 ? (
                          <TrendingUp className="h-3.5 w-3.5" aria-hidden />
                        ) : (
                          <TrendingDown className="h-3.5 w-3.5" aria-hidden />
                        )}
                        {delta > 0 ? `+${delta}` : delta}
                      </span>
                    ) : null}
                    <StatusBadge status={item.status} />
                  </Link>
                </li>
              );
            })}
          </ul>
        )}
      </Card>
    </div>
  );
}
