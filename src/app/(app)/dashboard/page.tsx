import Link from "next/link";
import { count, eq, sql } from "drizzle-orm";
import { AlertTriangle, ArrowRight, FileSearch, Gauge, Globe } from "lucide-react";
import { db } from "@/db";
import { auditFindings, audits, websites } from "@/db/schema";
import { requireUser } from "@/lib/auth/server";
import { Card } from "@/components/ui/card";
import { EmptyState, NewAuditLink, PageHeader, ScoreChip } from "@/components/ui/page";
import { ScoreBar } from "@/components/ui/score-bar";
import { StatusBadge } from "@/components/ui/status-badge";
import { formatDateTime } from "@/lib/utils";

function average(values: Array<number | null>) {
  const present = values.filter((value): value is number => value !== null);
  if (!present.length) return null;
  return Math.round(present.reduce((sum, value) => sum + value, 0) / present.length);
}

export default async function DashboardPage() {
  const user = await requireUser();
  const firstName = user.fullName.split(/\s+/)[0] || user.fullName;

  const [websiteCount, auditCount, avgScoreRows, issuesCountRows, recent] = await Promise.all([
    db.select({ value: count() }).from(websites).where(eq(websites.userId, user.userId)),
    db.select({ value: count() }).from(audits).where(eq(audits.userId, user.userId)),
    db
      .select({ value: sql<number>`coalesce(avg(${audits.overallScore}),0)::int` })
      .from(audits)
      .where(eq(audits.userId, user.userId)),
    db
      .select({ value: count() })
      .from(auditFindings)
      .innerJoin(audits, eq(audits.id, auditFindings.auditId))
      .where(eq(audits.userId, user.userId)),
    db
      .select({
        id: audits.id,
        domain: websites.domain,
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
      .limit(8),
  ]);

  const stats = [
    { label: "Websites tracked", value: websiteCount[0]?.value ?? 0, icon: Globe },
    { label: "Audits run", value: auditCount[0]?.value ?? 0, icon: FileSearch },
    { label: "Average score", value: avgScoreRows[0]?.value ?? 0, icon: Gauge },
    { label: "Open issues found", value: issuesCountRows[0]?.value ?? 0, icon: AlertTriangle },
  ];

  const categoryAverages = [
    { label: "Performance", score: average(recent.map((row) => row.performance)) },
    { label: "SEO", score: average(recent.map((row) => row.seo)) },
    { label: "Accessibility", score: average(recent.map((row) => row.accessibility)) },
    { label: "Security", score: average(recent.map((row) => row.security)) },
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        title={`Welcome back, ${firstName}`}
        description="Your prospect audits, major mistakes and outreach drafts — all in one place."
        action={<NewAuditLink />}
      />

      <section className="grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-4" aria-label="Workspace summary">
        {stats.map(({ label, value, icon: Icon }) => (
          <Card key={label} className="p-4 sm:p-5">
            <div className="flex items-start justify-between gap-2">
              <p className="text-[13px] font-medium leading-tight text-[var(--muted-foreground)]">{label}</p>
              <span className="grid h-8 w-8 shrink-0 place-items-center rounded-lg bg-[var(--primary-soft)] text-[var(--primary)]">
                <Icon className="h-4 w-4" aria-hidden />
              </span>
            </div>
            <p className="mono mt-2 text-3xl font-bold tracking-tight">{value}</p>
          </Card>
        ))}
      </section>

      <Card className="p-0 sm:p-0">
        <div className="flex items-center justify-between gap-3 px-5 pt-5 sm:px-6 sm:pt-6">
          <h2 className="text-lg font-semibold">Recent audits</h2>
          <Link
            href="/audits"
            className="inline-flex min-h-11 items-center gap-1 text-sm font-semibold text-[var(--primary)] hover:underline"
          >
            View all <ArrowRight className="h-4 w-4" aria-hidden />
          </Link>
        </div>

        {!recent.length ? (
          <EmptyState
            title="No audits yet"
            description="Run your first audit on a prospect's website and Auditly will surface the one major mistake to pitch."
            action={<NewAuditLink label="Run your first audit" />}
          />
        ) : (
          <>
            {/* Mobile cards */}
            <ul className="divide-y divide-[var(--border-subtle)] px-2 pb-2 md:hidden">
              {recent.map((row) => (
                <li key={row.id}>
                  <Link
                    href={`/audits/${row.id}`}
                    className="flex min-h-11 items-center gap-3 rounded-[var(--radius-md)] px-3 py-3 transition hover:bg-[var(--surface-hover)]"
                  >
                    <ScoreChip score={row.overallScore} />
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-sm font-semibold">{row.domain}</span>
                      <span className="block text-xs text-[var(--muted-foreground)]">
                        {formatDateTime(row.createdAt)}
                      </span>
                    </span>
                    <StatusBadge status={row.status} />
                  </Link>
                </li>
              ))}
            </ul>

            {/* Desktop table */}
            <div className="hidden overflow-x-auto px-6 pb-4 md:block">
              <table className="w-full min-w-[760px] text-left text-sm">
                <thead className="text-xs uppercase tracking-wide text-[var(--muted-foreground)]">
                  <tr>
                    <th className="py-3 pr-4 font-semibold">Domain</th>
                    <th className="py-3 pr-4 font-semibold">Overall</th>
                    <th className="py-3 pr-4 font-semibold">Performance</th>
                    <th className="py-3 pr-4 font-semibold">SEO</th>
                    <th className="py-3 pr-4 font-semibold">Accessibility</th>
                    <th className="py-3 pr-4 font-semibold">Security</th>
                    <th className="py-3 pr-4 font-semibold">Status</th>
                    <th className="py-3 font-semibold">Last scanned</th>
                  </tr>
                </thead>
                <tbody>
                  {recent.map((row) => (
                    <tr key={row.id} className="border-t border-[var(--border-subtle)] transition hover:bg-[var(--surface-hover)]/60">
                      <td className="max-w-56 truncate py-3 pr-4 font-medium">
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

      <section className="grid gap-4 lg:grid-cols-2">
        <Card>
          <h2 className="text-base font-semibold">Category averages</h2>
          <p className="mt-1 text-[13px] text-[var(--muted-foreground)]">
            Across your {recent.length} most recent audit{recent.length === 1 ? "" : "s"}.
          </p>
          <div className="mt-5 space-y-4">
            {categoryAverages.map((item) => (
              <ScoreBar key={item.label} label={item.label} score={item.score} />
            ))}
          </div>
        </Card>

        <Card>
          <h2 className="text-base font-semibold">Recent activity</h2>
          {recent.length ? (
            <ul className="mt-4 space-y-1 text-sm">
              {recent.slice(0, 5).map((item) => (
                <li key={`${item.id}-activity`}>
                  <Link
                    href={`/audits/${item.id}`}
                    className="flex min-h-11 flex-wrap items-center gap-x-2 gap-y-1 rounded-[var(--radius-sm)] px-2 py-2 transition hover:bg-[var(--surface-hover)]"
                  >
                    <span className="min-w-0 flex-1 truncate">
                      Audit for <span className="font-medium">{item.domain}</span>
                    </span>
                    <StatusBadge status={item.status} />
                    <span className="w-full text-xs text-[var(--muted-foreground)] sm:w-auto">
                      {formatDateTime(item.createdAt)}
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          ) : (
            <p className="mt-4 text-sm text-[var(--muted-foreground)]">
              Run your first audit to start activity tracking.
            </p>
          )}
        </Card>
      </section>
    </div>
  );
}
