import { Suspense } from "react";
import { NewAuditForm } from "@/components/audit/new-audit-form";
import { PageHeader } from "@/components/ui/page";

export default function NewAuditPage() {
  return (
    <div className="space-y-6">
      <PageHeader
        title="Which website should we audit?"
        description="Paste a prospect's public URL. Auditly checks it live and surfaces the one major mistake to pitch, with evidence and an outreach draft."
      />
      <Suspense fallback={<p className="text-sm text-[var(--muted-foreground)]">Loading audit form…</p>}>
        <NewAuditForm />
      </Suspense>
    </div>
  );
}
