import Link from "next/link";
import { and, eq, sql } from "drizzle-orm";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowRight, ExternalLink } from "lucide-react";
import { db } from "@/db";
import { audits, websites } from "@/db/schema";
import { requireUser } from "@/lib/auth/server";
import { Card } from "@/components/ui/card";
import { EmptyState, ScoreChip } from "@/components/ui/page";
import { StatusBadge } from "@/components/ui/status-badge";
import { formatDateTime } from "@/lib/utils";

export default async function WebsiteDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const user = await requireUser();
  const { id } = await params;

  const site = await db
    .select({ id: websites.id, domain: websites.domain, normalizedUrl: websites.normalizedUrl, createdAt: websites.createdAt })
    .from(websites)
    .where(and(eq(websites.id, id), eq(websites.userId, user.userId)))
    .limit(1);

  if (!site[0]) notFound();

  const history = await db
    .select({ id: audits.id, status: audits.status, overallScore: audits.overallScore, createdAt: audits.createdAt })
    .from(audits)
    .where(and(eq(audits.websiteId, id), eq(audits.userId, user.userId)))
    .orderBy(sql`${audits.createdAt} desc`)
    .limit(20);

  const latest = history[0];

  return (
    <div className="space-y-6">
      <Link
        href="/websites"
        className="inline-flex min-h-11 items-center gap-1.5 text-sm font-medium text-[var(--muted-foreground)] transition hover:text-[var(--foreground)]"
      >
        <ArrowLeft className="h-4 w-4" aria-hidden /> All websites
      </Link>

      <header className="flex flex-wrap items-start justify-between gap-4">
        <div className="min-w-0">
          <h1 className="break-words text-2xl font-bold tracking-tight sm:text-[28px]">{site[0].domain}</h1>
          <a
            href={site[0].normalizedUrl}
            target="_blank"
            rel="noreferrer"
            className="mt-1 inline-flex max-w-full items-center gap-1.5 break-all text-sm text-[var(--muted-foreground)] transition hover:text-[var(--primary)]"
          >
            {site[0].normalizedUrl}
            <ExternalLink className="h-3.5 w-3.5 shrink-0" aria-hidden />
          </a>
          <p className="mt-1 text-[13px] text-[var(--muted-foreground)]">
            Tracked since {formatDateTime(site[0].createdAt)}
            {latest ? ` · Latest score ${latest.overallScore ?? "—"}` : ""}
          </p>
        </div>
        <Link
          href={`/audits/new?url=${encodeURIComponent(site[0].normalizedUrl)}`}
          className="inline-flex min-h-11 shrink-0 items-center gap-2 rounded-[var(--radius-sm)] bg-gradient-to-r from-[var(--primary)] to-[#7c3aed] px-4 text-sm font-semibold text-white shadow-[0_6px_20px_rgba(79,70,229,0.35)] transition hover:brightness-110"
        >
          Run audit <ArrowRight className="h-4 w-4" aria-hidden />
        </Link>
      </header>

      <Card className="p-0 sm:p-0">
        <h2 className="px-5 pt-5 text-lg font-semibold sm:px-6 sm:pt-6">Audit history</h2>
        {!history.length ? (
          <EmptyState
            title="No audits for this website yet"
            description="Run an audit to see its score, major mistake and outreach draft."
          />
        ) : (
          <ul className="divide-y divide-[var(--border-subtle)] px-2 py-2">
            {history.map((item) => (
              <li key={item.id}>
                <Link
                  href={`/audits/${item.id}`}
                  className="flex min-h-11 flex-wrap items-center gap-3 rounded-[var(--radius-md)] px-3 py-3 transition hover:bg-[var(--surface-hover)]"
                >
                  <ScoreChip score={item.overallScore} />
                  <span className="min-w-0 flex-1 text-sm font-medium">{formatDateTime(item.createdAt)}</span>
                  <StatusBadge status={item.status} />
                </Link>
              </li>
            ))}
          </ul>
        )}
      </Card>
    </div>
  );
}
