"use client";

import { useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { ArrowRight, CheckCircle2, Globe, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";

const checks = [
  "Conversion leaks — contact paths, click-to-call, broken links",
  "SEO, security headers and accessibility signals",
  "Technology stack and AI-search readiness",
  "One major mistake + outreach email draft",
];

export function NewAuditForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  return (
    <div className="grid items-start gap-4 lg:grid-cols-[1.2fr_0.8fr]">
      <Card className="shadow-[var(--shadow-md)]">
        <form
          className="space-y-5"
          onSubmit={async (event) => {
            event.preventDefault();
            setLoading(true);
            setError(null);
            const form = new FormData(event.currentTarget);

            const res = await fetch("/api/audits", {
              method: "POST",
              headers: { "content-type": "application/json" },
              body: JSON.stringify({
                url: form.get("url"),
                pagesToScan: 1,
                mobile: true,
                detectTech: true,
              }),
            });

            const json = (await res.json().catch(() => ({}))) as { id?: string; error?: string };
            if (!res.ok || !json.id) {
              setError(json.error ?? "Unable to start audit.");
              setLoading(false);
              return;
            }

            router.push(`/audits/${json.id}`);
          }}
        >
          <div className="space-y-1.5">
            <label htmlFor="url" className="text-sm font-medium">
              Prospect website URL
            </label>
            <div className="relative">
              <Globe
                className="pointer-events-none absolute left-3.5 top-1/2 h-5 w-5 -translate-y-1/2 text-[var(--muted-foreground)]"
                aria-hidden
              />
              <Input
                id="url"
                name="url"
                type="url"
                required
                inputMode="url"
                autoComplete="url"
                placeholder="https://prospect-website.com"
                defaultValue={searchParams.get("url") ?? ""}
                className="h-12 pl-11 text-base sm:text-[15px]"
              />
            </div>
            <p className="text-[13px] text-[var(--muted-foreground)]">
              Public pages only. The target is validated before scanning, and findings come only from live
              evidence.
            </p>
          </div>

          {error ? (
            <p
              role="alert"
              className="rounded-[var(--radius-sm)] bg-[color-mix(in_srgb,var(--danger-foreground)_10%,transparent)] px-3.5 py-2.5 text-sm font-medium text-[var(--danger-foreground)]"
            >
              {error}
            </p>
          ) : null}

          <Button type="submit" size="lg" className="w-full sm:w-auto" disabled={loading}>
            {loading ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" aria-hidden /> Starting audit…
              </>
            ) : (
              <>
                Start audit <ArrowRight className="h-4 w-4" aria-hidden />
              </>
            )}
          </Button>
        </form>
      </Card>

      <Card>
        <h2 className="text-base font-semibold">What this audit checks</h2>
        <ul className="mt-4 space-y-3 text-sm text-[var(--muted-foreground)]">
          {checks.map((check) => (
            <li key={check} className="flex items-start gap-2.5">
              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[var(--accent)]" aria-hidden />
              <span className="min-w-0 leading-relaxed">{check}</span>
            </li>
          ))}
        </ul>
        <p className="mt-5 border-t border-[var(--border-subtle)] pt-4 text-[13px] leading-relaxed text-[var(--muted-foreground)]">
          One page scanned, mobile view, technology detection on. Google PageSpeed results are added to the
          report when Google returns them.
        </p>
      </Card>
    </div>
  );
}
