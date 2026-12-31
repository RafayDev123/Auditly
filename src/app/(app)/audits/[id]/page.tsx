import { and, asc, eq } from "drizzle-orm";
import { notFound } from "next/navigation";
import { db } from "@/db";
import {
  auditFindings,
  auditMetrics,
  auditStages,
  audits,
  websites,
} from "@/db/schema";
import { buildOutreachDraft, pickMajorMistake } from "@/lib/leads";
import { OutreachDraft } from "@/components/audit/outreach-draft";
import { SeverityBadge } from "@/components/ui/severity-badge";
import { Badge } from "@/components/ui/badge";
import { ScoreBar } from "@/components/ui/score-bar";
import { ScoreRing, scoreLabel } from "@/components/ui/score-ring";
import { ArrowLeft, CheckCircle2, ExternalLink, Mail, Target } from "lucide-react";
import Link from "next/link";
import { requireUser } from "@/lib/auth/server";
import { Card } from "@/components/ui/card";
import { StatusBadge } from "@/components/ui/status-badge";
import { formatDateTime } from "@/lib/utils";
import { AuditProgress } from "@/components/audit/audit-progress";
import { RescanButton } from "@/components/audit/rescan-button";
import { PageSpeedDeviceTabs } from "@/components/audit/pagespeed-device-tabs";
import { PageSpeedAutoRefresh } from "@/components/audit/pagespeed-auto-refresh";
import { DownloadReportButton } from "@/components/audit/download-report-button";
import { PAGESPEED_COMPLETION_KEYS } from "@/lib/pagespeed";

export default async function AuditReportPage({ params }: { params: Promise<{ id: string }> }) {
  const user = await requireUser();
  const { id } = await params;

  const audit = await db
    .select({
      id: audits.id,
      status: audits.status,
      targetUrl: audits.targetUrl,
      createdAt: audits.createdAt,
      errorMessage: audits.errorMessage,
      overallScore: audits.overallScore,
      performanceScore: audits.performanceScore,
      seoScore: audits.seoScore,
      accessibilityScore: audits.accessibilityScore,
      securityScore: audits.securityScore,
      uxScore: audits.uxScore,
      domain: websites.domain,
    })
    .from(audits)
    .innerJoin(websites, eq(websites.id, audits.websiteId))
    .where(and(eq(audits.id, id), eq(audits.userId, user.userId)))
    .limit(1);

  if (!audit[0]) notFound();

  const [stages, metrics, findings] = await Promise.all([
    db.select().from(auditStages).where(eq(auditStages.auditId, id)).orderBy(asc(auditStages.sortOrder)),
    db.select().from(auditMetrics).where(eq(auditMetrics.auditId, id)).orderBy(asc(auditMetrics.createdAt)),
    db.select().from(auditFindings).where(eq(auditFindings.auditId, id)).orderBy(asc(auditFindings.createdAt)),
  ]);

  const majorMistake = pickMajorMistake(findings);
  const outreachDraft = majorMistake
    ? buildOutreachDraft({ domain: audit[0].domain, finding: majorMistake })
    : null;

  const googleMetrics = metrics.filter((metric) => metric.source === "pagespeed-lab" || metric.source === "crux-field");
  const lighthouseMetrics = googleMetrics.filter((metric) => metric.source === "pagespeed-lab");
  const fieldMetrics = googleMetrics.filter((metric) => metric.source === "crux-field");
  const googleSuggestions = lighthouseMetrics.filter((metric) => metric.metricKey.includes("_suggestion_"));
  const googleReportMetrics = googleMetrics.filter(
    (metric) =>
      !metric.metricKey.includes("_suggestion_") &&
      !metric.metricKey.endsWith("_scan_complete") &&
      !metric.metricKey.endsWith("_diagnostics_complete"),
  );
  const pageSpeedWarning = stages.find((stage) => stage.stageKey === "performance")?.details;
  const lighthouseCategories = [
    { id: "performance", label: "Performance" },
    { id: "accessibility", label: "Accessibility" },
    { id: "best-practices", label: "Best Practices" },
    { id: "seo", label: "SEO" },
  ] as const;
  const lighthouseScoreData = lighthouseCategories.map((category) => ({
    category: category.label,
    mobile: metrics.find((metric) => metric.metricKey === `psi_mobile_${category.id}_score`)?.numericValue ?? null,
    desktop: metrics.find((metric) => metric.metricKey === `psi_desktop_${category.id}_score`)?.numericValue ?? null,
  }));
  const savedGoogleKeys = new Set(lighthouseMetrics.map((metric) => metric.metricKey));
  const needsGoogleRefresh = PAGESPEED_COMPLETION_KEYS.some((key) => !savedGoogleKeys.has(key));
  function hostnameFromUrl(value: unknown) {
    if (typeof value !== "string") return null;
    try {
      return new URL(value).hostname;
    } catch {
      return null;
    }
  }

  const googleRecommendationData = googleSuggestions.map((metric) => {
    const categoryId = metric.evidence?.category;
    const categoryLabel = lighthouseCategories.find((category) => category.id === categoryId)?.label ?? "Lighthouse";
    const strategy = metric.evidence?.strategy;
    return {
      category: categoryLabel,
      strategy: typeof strategy === "string" ? strategy : "device",
      title: metric.metricLabel,
      score: metric.numericValue,
      displayValue: typeof metric.evidence?.displayValue === "string" ? metric.evidence.displayValue : "",
      recommendation:
        typeof metric.evidence?.recommendation === "string"
          ? metric.evidence.recommendation
          : "Review this audit in Google PageSpeed Insights for details.",
      finalHost: hostnameFromUrl(metric.evidence?.finalUrl),
      diagnosticDetails:
        typeof metric.evidence?.diagnosticDetails === "string" ? metric.evidence.diagnosticDetails : null,
    };
  });

  function metricValue(metric: (typeof metrics)[number]) {
    if (metric.numericValue === null) return "—";
    const value = metric.metricKey.endsWith("_cls") ? metric.numericValue.toFixed(2) : metric.numericValue;
    return `${value}${metric.unit ? ` ${metric.unit}` : ""}`;
  }

  const deviceMetrics = {
    mobile: googleReportMetrics
      .filter((metric) => metric.source === "pagespeed-lab" && metric.metricKey.startsWith("psi_mobile_"))
      .map((metric) => ({ id: metric.id, label: metric.metricLabel, value: metricValue(metric) })),
    desktop: googleReportMetrics
      .filter((metric) => metric.source === "pagespeed-lab" && metric.metricKey.startsWith("psi_desktop_"))
      .map((metric) => ({ id: metric.id, label: metric.metricLabel, value: metricValue(metric) })),
  };
  const fieldMetricRows = fieldMetrics.map((metric) => ({
    id: metric.id,
    label: metric.metricLabel,
    value: metricValue(metric),
  }));

  const categoryScores = [
    { label: "Performance", score: audit[0].performanceScore },
    { label: "SEO", score: audit[0].seoScore },
    { label: "Accessibility", score: audit[0].accessibilityScore },
    { label: "Security", score: audit[0].securityScore },
    { label: "Conversion UX", score: audit[0].uxScore },
  ].filter((item) => item.score !== null);

  const pdfReport = {
    domain: audit[0].domain,
    targetUrl: audit[0].targetUrl,
    createdAt: audit[0].createdAt.toISOString(),
    status: audit[0].status,
    overallScore: audit[0].overallScore,
    categoryScores,
    majorMistake: majorMistake
      ? {
          title: majorMistake.title,
          severity: majorMistake.severity,
          category: majorMistake.category,
          summary: majorMistake.summary,
          whyItMatters: majorMistake.whyItMatters,
          recommendedFix: majorMistake.recommendedFix,
        }
      : null,
    findings: findings.map((finding) => ({
      title: finding.title,
      severity: finding.severity,
      category: finding.category,
      summary: finding.summary,
      whyItMatters: finding.whyItMatters,
      recommendedFix: finding.recommendedFix,
    })),
    pageSpeedScores: lighthouseScoreData,
    pageSpeedMetrics: googleReportMetrics.map((metric) => ({
      label: metric.metricLabel,
      value: metric.numericValue,
      unit: metric.unit ?? "",
      source:
        metric.source === "pagespeed-lab"
          ? `Google Lighthouse (${typeof metric.evidence?.strategy === "string" ? metric.evidence.strategy : "lab"})`
          : "Google CrUX real-user data",
    })),
    pageSpeedRecommendations: googleRecommendationData,
    outreachDraft,
  };

  return (
    <div className="space-y-6">
      <Link
        href="/audits"
        className="inline-flex min-h-11 items-center gap-1.5 text-sm font-medium text-[var(--muted-foreground)] transition hover:text-[var(--foreground)]"
      >
        <ArrowLeft className="h-4 w-4" aria-hidden /> All audits
      </Link>

      <header className="flex flex-wrap items-start justify-between gap-4">
        <div className="min-w-0">
          <p className="text-xs font-bold uppercase tracking-[0.16em] text-[var(--primary)]">Audit report</p>
          <h1 className="mt-1.5 break-words text-2xl font-bold tracking-tight sm:text-[32px]">{audit[0].domain}</h1>
          <a
            href={audit[0].targetUrl}
            target="_blank"
            rel="noreferrer"
            className="mt-1 inline-flex max-w-full items-center gap-1.5 break-all text-sm text-[var(--muted-foreground)] transition hover:text-[var(--primary)]"
          >
            {audit[0].targetUrl}
            <ExternalLink className="h-3.5 w-3.5 shrink-0" aria-hidden />
          </a>
          <div className="mt-3 flex flex-wrap items-center gap-2">
            <StatusBadge status={audit[0].status} />
            <span className="text-[13px] text-[var(--muted-foreground)]">
              Scanned {formatDateTime(audit[0].createdAt)}
            </span>
          </div>
        </div>
        <div className="flex flex-wrap gap-2">
          {audit[0].status === "completed" ? <DownloadReportButton report={pdfReport} /> : null}
          {audit[0].status !== "queued" && audit[0].status !== "running" ? (
            <RescanButton auditId={audit[0].id} />
          ) : null}
        </div>
      </header>

      <Card className="hero-glow shadow-[var(--shadow-md)]">
        <div className="flex flex-wrap items-center gap-6 sm:gap-8">
          <div className="flex flex-col items-center gap-2">
            <ScoreRing score={audit[0].overallScore} size={152} />
            {audit[0].overallScore !== null ? (
              <Badge tone={audit[0].overallScore >= 75 ? "success" : audit[0].overallScore >= 50 ? "warning" : "danger"}>
                {scoreLabel(audit[0].overallScore)}
              </Badge>
            ) : (
              <Badge>Score pending</Badge>
            )}
          </div>
          <div className="min-w-0 flex-1 basis-64">
            <h2 className="text-lg font-semibold">Overall Auditly score</h2>
            <p className="mt-1 text-sm leading-relaxed text-[var(--muted-foreground)]">
              Deterministic score from live checks on this page — conversion, SEO, security, accessibility and
              AI readiness. Google PageSpeed scores are shown separately below.
            </p>
            {categoryScores.length ? (
              <div className="mt-5 grid gap-x-8 gap-y-4 sm:grid-cols-2">
                {categoryScores.map((item) => (
                  <ScoreBar key={item.label} label={item.label} score={item.score} />
                ))}
              </div>
            ) : (
              <p className="mt-4 text-sm text-[var(--muted-foreground)]">
                Category scores appear here when the audit completes.
              </p>
            )}
          </div>
        </div>
      </Card>

      <AuditProgress auditId={audit[0].id} initialStatus={audit[0].status} />

      {audit[0].status === "completed" ? (
        <Card className="border-[color-mix(in_srgb,var(--accent)_40%,transparent)] bg-[color-mix(in_srgb,var(--accent)_7%,transparent)]">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex min-w-0 items-start gap-3">
              <CheckCircle2 className="mt-0.5 h-6 w-6 shrink-0 text-[var(--accent)]" aria-hidden />
              <div>
                <h2 className="text-base font-semibold">Your full PDF report is ready</h2>
                <p className="mt-1 text-sm text-[var(--muted-foreground)]">
                  Overall score, the one major mistake, all {findings.length} findings, PageSpeed results and the
                  outreach draft — in one PDF you can save or send to a prospect.
                </p>
              </div>
            </div>
            <DownloadReportButton report={pdfReport} prominent />
          </div>
        </Card>
      ) : null}

      {audit[0].status === "failed" ? (
        <Card className="border-[color-mix(in_srgb,var(--danger-foreground)_35%,transparent)] bg-[color-mix(in_srgb,var(--danger-foreground)_6%,transparent)]">
          <h2 className="text-base font-semibold text-[var(--danger-foreground)]">Audit failed</h2>
          <p className="mt-2 text-sm text-[var(--muted-foreground)]">{audit[0].errorMessage ?? "The scan could not complete."}</p>
        </Card>
      ) : null}

      {majorMistake ? (
        <Card className="border-[color-mix(in_srgb,var(--danger-foreground)_35%,transparent)] shadow-[var(--shadow-md)]">
          <div className="flex flex-wrap items-center gap-2">
            <span className="grid h-9 w-9 place-items-center rounded-[var(--radius-sm)] bg-[color-mix(in_srgb,var(--danger-foreground)_12%,transparent)] text-[var(--danger-foreground)]">
              <Target className="h-5 w-5" aria-hidden />
            </span>
            <h2 className="text-base font-semibold">The one major mistake</h2>
            <SeverityBadge severity={majorMistake.severity} />
          </div>
          <h3 className="mt-4 text-xl font-bold tracking-tight sm:text-2xl">{majorMistake.title}</h3>
          <p className="mt-2 text-sm text-[var(--muted-foreground)]">
            <strong className="text-[var(--foreground)]">Evidence:</strong> {majorMistake.summary}
          </p>
          <p className="mt-2 text-sm text-[var(--muted-foreground)]">
            <strong className="text-[var(--foreground)]">Why it costs enquiries:</strong> {majorMistake.whyItMatters}
          </p>
          <p className="mt-2 text-sm text-[var(--muted-foreground)]">
            <strong className="text-[var(--foreground)]">The fix:</strong> {majorMistake.recommendedFix}
          </p>
          {outreachDraft ? (
            <div className="mt-6 border-t border-[var(--border-subtle)] pt-5">
              <h3 className="flex items-center gap-2 text-sm font-semibold">
                <Mail className="h-4 w-4 text-[var(--primary)]" aria-hidden /> Outreach email draft
              </h3>
              <p className="mb-3 mt-1 text-xs text-[var(--muted-foreground)]">
                Built only from the verified finding above. Edit the name and portfolio link before sending.
              </p>
              <OutreachDraft draft={outreachDraft} />
            </div>
          ) : null}
        </Card>
      ) : null}

      {findings.length > 0 ? (
        <Card>
          <h2 className="text-lg font-semibold">All findings ({findings.length})</h2>
          <div className="mt-2 divide-y divide-[var(--border-subtle)]">
            {findings.map((finding) => (
              <article key={finding.id} className="py-5">
                <div className="flex flex-wrap items-center gap-2">
                  <SeverityBadge severity={finding.severity} />
                  <span className="text-xs uppercase tracking-wide text-[var(--muted-foreground)]">{finding.category}</span>
                </div>
                <h3 className="mt-2.5 text-[15px] font-semibold">{finding.title}</h3>
                <p className="mt-1.5 text-sm leading-relaxed text-[var(--muted-foreground)]">{finding.summary}</p>
                <p className="mt-1 text-sm text-[var(--muted-foreground)]">
                  <strong className="text-[var(--foreground)]">Fix:</strong> {finding.recommendedFix}
                </p>
              </article>
            ))}
          </div>
        </Card>
      ) : null}

      <Card>
        <h2 className="text-lg font-semibold">Google PageSpeed Insights</h2>
        <p className="mt-1 text-sm text-[var(--muted-foreground)]">Lighthouse category scores from Google PageSpeed Insights.</p>
        {audit[0].status === "completed" ? (
          <PageSpeedAutoRefresh auditId={audit[0].id} needed={needsGoogleRefresh} />
        ) : null}
        {!lighthouseMetrics.length ? (
          <p className="mt-3 text-sm text-[var(--muted-foreground)]">
            PageSpeed results are unavailable. {pageSpeedWarning ?? "No Google Lighthouse results were saved for this audit."}
          </p>
        ) : null}
        {lighthouseMetrics.length > 0 && !fieldMetrics.length ? (
          <p className="mt-3 text-sm text-[var(--muted-foreground)]">
            CrUX field data is unavailable for this page or origin; lab results are shown below.
          </p>
        ) : null}
        {pageSpeedWarning ? (
          <p className="mt-3 text-sm text-[var(--warning-foreground)]" role="status">
            {pageSpeedWarning}
          </p>
        ) : null}
        <PageSpeedDeviceTabs
          scores={lighthouseScoreData}
          metrics={deviceMetrics}
          recommendations={googleRecommendationData}
          domain={audit[0].domain}
        />
        {fieldMetricRows.length ? (
          <div className="mt-6 border-t border-[var(--border-subtle)] pt-4">
            <h3 className="text-sm font-semibold">Real-user data (CrUX)</h3>
            <p className="mt-1 text-xs text-[var(--muted-foreground)]">
              Based on real visits over the last 28 days; this data is shared across device tabs.
            </p>
            <div className="mt-2 overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="text-xs text-[var(--muted-foreground)]">
                  <tr>
                    <th className="py-1">Metric</th>
                    <th className="py-1">Value</th>
                  </tr>
                </thead>
                <tbody>
                  {fieldMetricRows.map((metric) => (
                    <tr key={metric.id} className="border-t border-[var(--border-subtle)]">
                      <td className="py-2">{metric.label}</td>
                      <td className="mono py-2">{metric.value}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        ) : null}
      </Card>

    </div>
  );
}
