import Link from "next/link";
import { eq, sql } from "drizzle-orm";
import { ArrowRight, Globe } from "lucide-react";
import { db } from "@/db";
import { audits, websites } from "@/db/schema";
import { requireUser } from "@/lib/auth/server";
import { Card } from "@/components/ui/card";
import { EmptyState, NewAuditLink, PageHeader, ScoreChip } from "@/components/ui/page";
import { StatusBadge } from "@/components/ui/status-badge";
import { formatDateTime } from "@/lib/utils";

export default async function WebsitesPage() {
  const user = await requireUser();

  const list = await db
    .select({
      id: websites.id,
      domain: websites.domain,
      normalizedUrl: websites.normalizedUrl,
      updatedAt: websites.updatedAt,
      latestAuditId: websites.latestAuditId,
      latestScore: audits.overallScore,
      latestStatus: audits.status,
      latestScan: audits.createdAt,
    })
    .from(websites)
    .leftJoin(audits, eq(audits.id, websites.latestAuditId))
    .where(eq(websites.userId, user.userId))
    .orderBy(sql`${websites.updatedAt} desc`);

  return (
    <div className="space-y-6">
      <PageHeader
        title="Websites"
        description="Prospect and client domains you have audited, with their latest score."
        action={<NewAuditLink label="Audit website" />}
      />

      {!list.length ? (
        <Card className="p-0 sm:p-0">
          <EmptyState
            title="No websites yet"
            description="Audit a prospect's website and it will be tracked here with its score history."
            action={<NewAuditLink label="Audit your first website" />}
          />
        </Card>
      ) : (
        <ul className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {list.map((site) => (
            <li key={site.id}>
              <Card className="flex h-full flex-col transition hover:-translate-y-0.5 hover:shadow-[var(--shadow-md)]">
                <div className="flex items-start justify-between gap-3">
                  <span className="grid h-11 w-11 shrink-0 place-items-center rounded-[var(--radius-sm)] bg-[var(--primary-soft)] text-[var(--primary)]">
                    <Globe className="h-5 w-5" aria-hidden />
                  </span>
                  <ScoreChip score={site.latestScore} />
                </div>
                <h2 className="mt-4 truncate text-base font-semibold" title={site.domain}>
                  {site.domain}
                </h2>
                <p className="truncate text-[13px] text-[var(--muted-foreground)]" title={site.normalizedUrl}>
                  {site.normalizedUrl}
                </p>
                <div className="mt-3 flex flex-wrap items-center gap-2 text-xs text-[var(--muted-foreground)]">
                  {site.latestStatus ? (
                    <StatusBadge status={site.latestStatus} />
                  ) : (
                    <span>Not scanned yet</span>
                  )}
                  <span>Last scan: {formatDateTime(site.latestScan)}</span>
                </div>
                <div className="mt-5 flex gap-2 border-t border-[var(--border-subtle)] pt-4">
                  <Link
                    href={`/websites/${site.id}`}
                    className="inline-flex min-h-11 flex-1 items-center justify-center gap-1.5 rounded-[var(--radius-sm)] border border-[var(--border)] bg-[var(--surface-elevated)] px-3 text-sm font-semibold transition hover:bg-[var(--surface-hover)]"
                  >
                    View history
                  </Link>
                  <Link
                    href={`/audits/new?url=${encodeURIComponent(site.normalizedUrl)}`}
                    className="inline-flex min-h-11 flex-1 items-center justify-center gap-1.5 rounded-[var(--radius-sm)] bg-gradient-to-r from-[var(--primary)] to-[#7c3aed] px-3 text-sm font-semibold text-white transition hover:brightness-110"
                  >
                    Re-audit <ArrowRight className="h-4 w-4" aria-hidden />
                  </Link>
                </div>
              </Card>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
