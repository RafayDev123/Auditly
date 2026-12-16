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
      <pre className="whitespace-pre-wrap rounded-xl border border-[var(--border-subtle)] bg-[var(--surface)] p-4 text-sm leading-relaxed">
        {draft}
      </pre>
      <Button type="button" onClick={copy} className="mt-3">
        {copied ? <Check className="mr-2 h-4 w-4" aria-hidden /> : <Copy className="mr-2 h-4 w-4" aria-hidden />}
        {copied ? "Copied" : "Copy email"}
      </Button>
    </div>
  );
}
