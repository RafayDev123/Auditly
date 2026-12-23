"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { CheckCircle2, Circle, Loader2, XCircle } from "lucide-react";
import { cn } from "@/lib/utils";

type Stage = {
  id: string;
  stageKey: string;
  label: string;
  status: "pending" | "running" | "completed" | "failed";
  details: string | null;
};

export function AuditProgress({ auditId, initialStatus }: { auditId: string; initialStatus: string }) {
  const router = useRouter();
  const [status, setStatus] = useState(initialStatus);
  const [stages, setStages] = useState<Stage[]>([]);

  useEffect(() => {
    let stop = false;
    const timer = setInterval(async () => {
      const res = await fetch(`/api/audits/${auditId}/status`, { cache: "no-store" });
      if (!res.ok) return;
      const json = (await res.json()) as { audit: { status: string }; stages: Stage[] };
      if (stop) return;
      setStatus(json.audit.status);
      setStages(json.stages);

      if (json.audit.status === "completed" || json.audit.status === "failed" || json.audit.status === "partial") {
        clearInterval(timer);
        router.refresh();
      }
    }, 1800);

    return () => {
      stop = true;
      clearInterval(timer);
    };
  }, [auditId, router]);

  if (status === "completed") return null;

  return (
    <section className="surface p-5 shadow-[var(--shadow-sm)] sm:p-6" role="status" aria-live="polite">
      <h2 className="flex items-center gap-2.5 text-base font-semibold">
        <Loader2 className="h-5 w-5 animate-spin text-[var(--primary)]" aria-hidden />
        {status === "failed" ? "Scan stopped" : "Running your audit…"}
      </h2>
      <p className="mt-1 text-sm text-[var(--muted-foreground)]">
        Checking the live site. This page updates automatically — no need to refresh.
      </p>
      {stages.length ? (
        <ul className="mt-4 space-y-1 text-sm">
          {stages.map((stage) => (
            <li
              key={stage.id}
              className={cn(
                "flex min-h-11 items-center justify-between gap-3 rounded-[var(--radius-sm)] px-3 py-2",
                stage.status === "running" && "bg-[var(--primary-soft)]",
              )}
            >
              <span className="min-w-0">{stage.label}</span>
              {stage.status === "completed" ? (
                <CheckCircle2 className="h-5 w-5 shrink-0 text-[var(--accent)]" aria-label="Completed" />
              ) : stage.status === "running" ? (
                <Loader2 className="h-5 w-5 shrink-0 animate-spin text-[var(--primary)]" aria-label="Running" />
              ) : stage.status === "failed" ? (
                <XCircle className="h-5 w-5 shrink-0 text-[var(--danger-foreground)]" aria-label="Failed" />
              ) : (
                <Circle className="h-5 w-5 shrink-0 text-[var(--muted-foreground)]" aria-label="Pending" />
              )}
            </li>
          ))}
        </ul>
      ) : null}
    </section>
  );
}
