import Link from "next/link";
import { eq, sql } from "drizzle-orm";
import { db } from "@/db";
import { audits, websites } from "@/db/schema";
import { requireUser } from "@/lib/auth/server";
import { Card } from "@/components/ui/card";
import { EmptyState, NewAuditLink, PageHeader, ScoreChip } from "@/components/ui/page";
import { StatusBadge } from "@/components/ui/status-badge";
import { formatDateTime } from "@/lib/utils";

export default async function AuditsPage() {
  const user = await requireUser();
  const list = await db
    .select({
      id: audits.id,
      domain: websites.domain,
      targetUrl: audits.targetUrl,
      status: audits.status,
      overallScore: audits.overallScore,
      performance: audits.performanceScore,
      seo: audits.seoScore,
      accessibility: audits.accessibilityScore,
      security: audits.securityScore,
      createdAt: audits.createdAt,
    })
    .from(audits)
    .innerJoin(websites, eq(websites.id, audits.websiteId))
    .where(eq(audits.userId, user.userId))
    .orderBy(sql`${audits.createdAt} desc`)
    .limit(100);

  return (
    <div className="space-y-6">
      <PageHeader
        title="Audits"
        description="Every prospect scan, with deterministic scores and the major mistake to pitch."
        action={<NewAuditLink />}
      />

      <Card className="p-0 sm:p-0">
        {!list.length ? (
          <EmptyState
            title="No audits yet"
            description="Run your first audit to start tracking website health and collecting pitch-ready findings."
            action={<NewAuditLink label="Run your first audit" />}
          />
        ) : (
          <>
            <ul className="divide-y divide-[var(--border-subtle)] px-2 py-2 md:hidden">
              {list.map((row) => (
                <li key={row.id}>
                  <Link
                    href={`/audits/${row.id}`}
                    className="flex min-h-11 items-center gap-3 rounded-[var(--radius-md)] px-3 py-3 transition hover:bg-[var(--surface-hover)]"
                  >
                    <ScoreChip score={row.overallScore} />
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-sm font-semibold">{row.domain}</span>
                      <span className="block truncate text-xs text-[var(--muted-foreground)]">
                        {formatDateTime(row.createdAt)}
                      </span>
                    </span>
                    <StatusBadge status={row.status} />
                  </Link>
                </li>
              ))}
            </ul>

            <div className="hidden overflow-x-auto px-6 py-2 md:block">
              <table className="w-full min-w-[860px] text-left text-sm">
                <thead className="text-xs uppercase tracking-wide text-[var(--muted-foreground)]">
                  <tr>
                    <th className="py-3 pr-4 font-semibold">Domain</th>
                    <th className="py-3 pr-4 font-semibold">Overall</th>
                    <th className="py-3 pr-4 font-semibold">Performance</th>
                    <th className="py-3 pr-4 font-semibold">SEO</th>
                    <th className="py-3 pr-4 font-semibold">Accessibility</th>
                    <th className="py-3 pr-4 font-semibold">Security</th>
                    <th className="py-3 pr-4 font-semibold">Status</th>
                    <th className="py-3 font-semibold">Scanned</th>
                  </tr>
                </thead>
                <tbody>
                  {list.map((row) => (
                    <tr key={row.id} className="border-t border-[var(--border-subtle)] transition hover:bg-[var(--surface-hover)]/60">
                      <td className="max-w-64 truncate py-3 pr-4 font-medium">
                        <Link href={`/audits/${row.id}`} className="hover:text-[var(--primary)] hover:underline">
                          {row.domain}
                        </Link>
                      </td>
                      <td className="py-3 pr-4"><ScoreChip score={row.overallScore} /></td>
                      <td className="mono py-3 pr-4">{row.performance ?? "—"}</td>
                      <td className="mono py-3 pr-4">{row.seo ?? "—"}</td>
                      <td className="mono py-3 pr-4">{row.accessibility ?? "—"}</td>
                      <td className="mono py-3 pr-4">{row.security ?? "—"}</td>
                      <td className="py-3 pr-4"><StatusBadge status={row.status} /></td>
                      <td className="whitespace-nowrap py-3 text-[var(--muted-foreground)]">
                        {formatDateTime(row.createdAt)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </>
        )}
      </Card>
    </div>
  );
}
