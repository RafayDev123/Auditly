"use client";

import { useState } from "react";
import { Check, Copy } from "lucide-react";
import { Button } from "@/components/ui/button";

export function OutreachDraft({ draft }: { draft: string }) {
  const [copied, setCopied] = useState(false);

  async function copy() {
    try {
      await navigator.clipboard.writeText(draft);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  }

  return (
    <div>
      <pre className="whitespace-pre-wrap break-words rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--muted)]/50 p-4 font-sans text-sm leading-relaxed sm:p-5">
        {draft}
      </pre>
      <Button type="button" onClick={copy} className="mt-3 w-full sm:w-auto" aria-live="polite">
        {copied ? <Check className="h-4 w-4" aria-hidden /> : <Copy className="h-4 w-4" aria-hidden />}
        {copied ? "Copied" : "Copy email"}
      </Button>
    </div>
  );
}
