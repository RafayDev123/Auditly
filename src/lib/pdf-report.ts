import type { jsPDF } from "jspdf";

/**
 * Full Auditly PDF report generation.
 *
 * Kept as a pure builder (document passed in) so the exact same code path
 * runs in the browser download button and in headless verification scripts.
 * Every section is optional-safe: missing PageSpeed data, findings or an
 * outreach draft render an honest "not available" line instead of gaps.
 */

export interface PdfFinding {
  title: string;
  severity: string;
  category: string;
  summary: string;
  whyItMatters?: string | null;
  recommendedFix: string;
}

export interface AuditPdfData {
  domain: string;
  targetUrl: string;
  createdAt: string; // ISO string
  status: string;
  overallScore: number | null;
  categoryScores: Array<{ label: string; score: number | null }>;
  majorMistake: PdfFinding | null;
  findings: PdfFinding[];
  pageSpeedScores: Array<{ category: string; mobile: number | null; desktop: number | null }>;
  pageSpeedMetrics: Array<{ label: string; value: number | null; unit: string; source: string }>;
  pageSpeedRecommendations: Array<{
    category: string;
    strategy: string;
    title: string;
    score: number | null;
    displayValue: string;
    recommendation: string;
    finalHost: string | null;
    diagnosticDetails: string | null;
  }>;
  outreachDraft: string | null;
}

export function auditPdfFilename(domain: string): string {
  const slug = domain
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
  return `${slug || "website"}-auditly-report.pdf`;
}

export function scoreVerdict(score: number | null): string {
  if (score === null) return "Score pending";
  if (score >= 90) return "Healthy";
  if (score >= 75) return "Good";
  if (score >= 50) return "Needs improvement";
  return "Critical";
}

const INDIGO: [number, number, number] = [79, 70, 229];
const VIOLET: [number, number, number] = [124, 58, 237];
const INK: [number, number, number] = [24, 24, 38];
const MUTED: [number, number, number] = [96, 96, 118];
const LIGHT_BG: [number, number, number] = [244, 244, 252];
const DANGER: [number, number, number] = [190, 30, 45];
const WARNING: [number, number, number] = [180, 110, 0];
const SUCCESS: [number, number, number] = [16, 140, 90];

function severityColor(severity: string): [number, number, number] {
  switch (severity.toLowerCase()) {
    case "critical":
    case "high":
      return DANGER;
    case "medium":
      return WARNING;
    case "low":
      return [70, 110, 200];
    default:
      return MUTED;
  }
}

function scoreColor(score: number | null): [number, number, number] {
  if (score === null) return MUTED;
  if (score >= 75) return SUCCESS;
  if (score >= 50) return WARNING;
  return DANGER;
}

function titleCase(value: string): string {
  return value.replace(/[_-]+/g, " ").replace(/\b\w/g, (c) => c.toUpperCase());
}

export function buildAuditPdf(doc: jsPDF, report: AuditPdfData): void {
  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  const margin = 44;
  const contentWidth = pageWidth - margin * 2;
  const bottomLimit = pageHeight - 56;
  let y = margin;

  const ensureSpace = (height: number) => {
    if (y + height > bottomLimit) {
      doc.addPage();
      y = margin;
    }
  };

  const setColor = (rgb: [number, number, number]) => doc.setTextColor(rgb[0], rgb[1], rgb[2]);
  const setFill = (rgb: [number, number, number]) => doc.setFillColor(rgb[0], rgb[1], rgb[2]);

  /** Wrapped paragraph; returns after advancing y. */
  const paragraph = (
    text: string,
    opts: { size?: number; gap?: number; bold?: boolean; color?: [number, number, number]; lineHeight?: number } = {},
  ) => {
    const size = opts.size ?? 10;
    const lineHeight = opts.lineHeight ?? size * 1.45;
    doc.setFont("helvetica", opts.bold ? "bold" : "normal");
    doc.setFontSize(size);
    setColor(opts.color ?? INK);
    const lines = doc.splitTextToSize(text, contentWidth) as string[];
    for (const line of lines) {
      ensureSpace(lineHeight);
      doc.text(line, margin, y);
      y += lineHeight;
    }
    y += opts.gap ?? 4;
  };

  const heading = (text: string) => {
    ensureSpace(34);
    y += 8;
    setFill(INDIGO);
    doc.roundedRect(margin, y - 11, 4, 16, 2, 2, "F");
    doc.setFont("helvetica", "bold");
    doc.setFontSize(14);
    setColor(INK);
    doc.text(text, margin + 12, y + 2);
    y += 18;
  };

  const scoreBar = (label: string, score: number | null) => {
    ensureSpace(30);
    doc.setFont("helvetica", "normal");
    doc.setFontSize(10);
    setColor(INK);
    doc.text(label, margin, y);
    doc.setFont("helvetica", "bold");
    setColor(scoreColor(score));
    doc.text(score === null ? "—" : `${Math.round(score)}/100`, pageWidth - margin, y, { align: "right" });
    y += 6;
    setFill([230, 230, 242]);
    doc.roundedRect(margin, y, contentWidth, 6, 3, 3, "F");
    if (score !== null) {
      const width = Math.max(6, (Math.min(100, Math.max(0, score)) / 100) * contentWidth);
      setFill(scoreColor(score));
      doc.roundedRect(margin, y, width, 6, 3, 3, "F");
    }
    y += 18;
  };

  // ---------- Cover header ----------
  setFill(INDIGO);
  doc.rect(0, 0, pageWidth, 118, "F");
  setFill(VIOLET);
  doc.rect(0, 112, pageWidth, 6, "F");
  doc.setFont("helvetica", "bold");
  doc.setFontSize(22);
  doc.setTextColor(255, 255, 255);
  doc.text("Auditly", margin, 48);
  doc.setFont("helvetica", "normal");
  doc.setFontSize(11);
  doc.text("Website audit report", margin, 68);
  doc.setFontSize(15);
  doc.setFont("helvetica", "bold");
  const domainLines = doc.splitTextToSize(report.domain, contentWidth) as string[];
  doc.text(domainLines[0] ?? report.domain, margin, 94);
  y = 142;

  paragraph(report.targetUrl, { size: 10, color: MUTED, gap: 2 });
  const scanned = new Date(report.createdAt);
  paragraph(
    `Scanned: ${Number.isNaN(scanned.getTime()) ? report.createdAt : scanned.toLocaleString()}  ·  Status: ${titleCase(report.status)}`,
    { size: 10, color: MUTED, gap: 10 },
  );

  // ---------- Overall score ----------
  heading("Overall Auditly score");
  ensureSpace(64);
  setFill(LIGHT_BG);
  doc.roundedRect(margin, y, contentWidth, 58, 8, 8, "F");
  doc.setFont("helvetica", "bold");
  doc.setFontSize(30);
  setColor(scoreColor(report.overallScore));
  const overallText = report.overallScore === null ? "—" : `${Math.round(report.overallScore)}`;
  doc.text(overallText, margin + 18, y + 40);
  const overallWidth = doc.getTextWidth(overallText);
  doc.setFontSize(12);
  setColor(MUTED);
  doc.text("/ 100", margin + 18 + overallWidth + 5, y + 40);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(13);
  setColor(INK);
  doc.text(scoreVerdict(report.overallScore), margin + 120, y + 28);
  doc.setFont("helvetica", "normal");
  doc.setFontSize(9.5);
  setColor(MUTED);
  const verdictNote = doc.splitTextToSize(
    "Deterministic score from live checks: conversion, SEO, security, accessibility and AI readiness.",
    contentWidth - 138,
  ) as string[];
  doc.text(verdictNote.slice(0, 2), margin + 120, y + 43);
  y += 72;

  if (report.categoryScores.length) {
    heading("Category scores");
    for (const item of report.categoryScores) scoreBar(item.label, item.score);
  }

  // ---------- Major mistake ----------
  heading("The one major mistake");
  if (report.majorMistake) {
    const major = report.majorMistake;
    paragraph(`${major.title}  (${titleCase(major.severity)} · ${titleCase(major.category)})`, {
      size: 12,
      bold: true,
      color: severityColor(major.severity),
      gap: 6,
    });
    paragraph(`Evidence: ${major.summary}`, { size: 10, gap: 4 });
    if (major.whyItMatters) paragraph(`Why it costs enquiries: ${major.whyItMatters}`, { size: 10, gap: 4 });
    paragraph(`The fix: ${major.recommendedFix}`, { size: 10, gap: 6 });
  } else {
    paragraph("No major mistake was found in this audit — no verified findings were recorded.", { size: 10, color: MUTED });
  }

  // ---------- All findings ----------
  heading(`All findings (${report.findings.length})`);
  if (!report.findings.length) {
    paragraph("No findings were recorded for this audit.", { size: 10, color: MUTED });
  } else {
    report.findings.forEach((finding, index) => {
      paragraph(
        `${index + 1}. ${finding.title}  (${titleCase(finding.severity)} · ${titleCase(finding.category)})`,
        { size: 10.5, bold: true, color: severityColor(finding.severity), gap: 2 },
      );
      paragraph(`Evidence: ${finding.summary}`, { size: 9.5, gap: 2 });
      if (finding.whyItMatters) paragraph(`Why it matters: ${finding.whyItMatters}`, { size: 9.5, gap: 2 });
      paragraph(`Fix: ${finding.recommendedFix}`, { size: 9.5, gap: 8 });
    });
  }

  // ---------- PageSpeed ----------
  heading("Google PageSpeed Insights");
  const hasPageSpeedScores = report.pageSpeedScores.some((s) => s.mobile !== null || s.desktop !== null);
  if (hasPageSpeedScores) {
    for (const score of report.pageSpeedScores) {
      paragraph(
        `${score.category}:  Mobile ${score.mobile === null ? "—" : `${Math.round(score.mobile)}/100`}  ·  Desktop ${score.desktop === null ? "—" : `${Math.round(score.desktop)}/100`}`,
        { size: 10, gap: 3 },
      );
    }
    y += 4;
  } else {
    paragraph("PageSpeed scores were not available for this audit.", { size: 10, color: MUTED });
  }

  if (report.pageSpeedMetrics.length) {
    heading("Performance metrics");
    for (const metric of report.pageSpeedMetrics) {
      paragraph(
        `${metric.label}: ${metric.value === null ? "—" : metric.value}${metric.unit ? ` ${metric.unit}` : ""}  (${metric.source})`,
        { size: 9.5, gap: 3 },
      );
    }
  }

  if (report.pageSpeedRecommendations.length) {
    heading("Lighthouse recommendations");
    report.pageSpeedRecommendations.forEach((item, index) => {
      paragraph(`${index + 1}. ${item.title} (${item.category}, ${item.strategy})`, { size: 10, bold: true, gap: 2 });
      if (item.finalHost && item.finalHost !== report.domain) {
        paragraph(`Lighthouse followed a redirect and analyzed ${item.finalHost}.`, { size: 9, color: MUTED, gap: 2 });
      }
      paragraph(
        `Audit score: ${item.score === null ? "—" : `${Math.round(item.score)}/100`}${item.displayValue ? `  ·  ${item.displayValue}` : ""}`,
        { size: 9.5, gap: 2 },
      );
      paragraph(item.recommendation, { size: 9.5, gap: 4 });
      if (item.diagnosticDetails) {
        paragraph(`Diagnostic details: ${item.diagnosticDetails}`, { size: 8.5, color: MUTED, gap: 6 });
      }
    });
  }

  // ---------- Outreach draft ----------
  if (report.outreachDraft) {
    heading("Outreach email draft");
    paragraph("Built only from the verified major mistake above. Edit the name and portfolio link before sending.", {
      size: 9,
      color: MUTED,
      gap: 6,
    });
    for (const block of report.outreachDraft.split("\n")) {
      if (block.trim() === "") {
        y += 6;
      } else {
        paragraph(block, { size: 10, gap: 2 });
      }
    }
  }

  // ---------- Footer on every page ----------
  const totalPages = doc.getNumberOfPages();
  for (let page = 1; page <= totalPages; page += 1) {
    doc.setPage(page);
    doc.setFont("helvetica", "normal");
    doc.setFontSize(8);
    setColor(MUTED);
    doc.text("Generated by Auditly — web-auditly.vercel.app", margin, pageHeight - 26);
    doc.text(`Page ${page} of ${totalPages}`, pageWidth - margin, pageHeight - 26, { align: "right" });
  }
}
