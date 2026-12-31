"use client";

import { useState } from "react";
import { Download, FileText } from "lucide-react";
import { Button } from "@/components/ui/button";
import { auditPdfFilename, buildAuditPdf, type AuditPdfData } from "@/lib/pdf-report";

export function DownloadReportButton({
  report,
  prominent = false,
}: {
  report: AuditPdfData;
  prominent?: boolean;
}) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function downloadReport() {
    setLoading(true);
    setError(null);
    try {
      const { jsPDF } = await import("jspdf");
      const document = new jsPDF({ unit: "pt", format: "a4" });
      buildAuditPdf(document, report);
      document.save(auditPdfFilename(report.domain));
    } catch {
      setError("PDF could not be generated. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <span className="inline-flex flex-col items-start gap-1">
      <Button
        type="button"
        variant={prominent ? "primary" : "secondary"}
        onClick={downloadReport}
        disabled={loading}
      >
        {prominent ? (
          <FileText className="h-4 w-4" aria-hidden="true" />
        ) : (
          <Download className="h-4 w-4" aria-hidden="true" />
        )}
        {loading ? "Preparing PDF..." : "Download full PDF report"}
      </Button>
      {error ? (
        <span role="alert" className="text-xs text-[var(--danger-foreground)]">
          {error}
        </span>
      ) : null}
    </span>
  );
}
