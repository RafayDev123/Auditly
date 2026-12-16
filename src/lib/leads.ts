import type { Severity } from "@/lib/types";

export interface LeadFinding {
  title: string;
  summary: string;
  whyItMatters: string;
  recommendedFix: string;
  severity: Severity;
  category: string;
}

const SEVERITY_RANK: Record<Severity, number> = {
  critical: 5,
  high: 4,
  medium: 3,
  low: 2,
  info: 1,
};

/**
 * The one major mistake: the highest-severity verified finding.
 * Conversion/UX problems outrank technical ones at equal severity because
 * they are what a prospect feels as lost enquiries.
 */
export function pickMajorMistake<T extends LeadFinding>(findings: T[]): T | null {
  if (!findings.length) return null;
  return [...findings].sort((a, b) => {
    const bySeverity = SEVERITY_RANK[b.severity] - SEVERITY_RANK[a.severity];
    if (bySeverity !== 0) return bySeverity;
    const rank = (f: T) => (f.category === "ux" ? 2 : f.category === "seo" ? 1 : 0);
    return rank(b) - rank(a);
  })[0];
}

/**
 * Outreach email draft built only from a verified finding.
 * Mirrors the direct major-mistake pitch: name the issue, show evidence,
 * offer the fix, link the portfolio, ask one question.
 */
export function buildOutreachDraft({
  domain,
  finding,
  senderName = "Rafay Siddiqui",
  portfolioUrl = "https://rafaysiddiqui.vercel.app/",
}: {
  domain: string;
  finding: LeadFinding;
  senderName?: string;
  portfolioUrl?: string;
}) {
  return `Subject: Quick website issue I spotted for ${domain}

Hi,

I was looking at ${domain} and noticed one major issue: ${finding.title.toLowerCase()}.

Evidence: ${finding.summary}
${finding.whyItMatters}

I can fix this and update the UI with a modern, responsive design. Here is my portfolio: ${portfolioUrl}

Would you be open to discussing this?

Best regards,
${senderName}
Frontend Developer — React / Next.js`;
}
