"use client";

import Link from "next/link";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

export function ForgotPasswordForm() {
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState<string | null>(null);

  return (
    <form
      className="space-y-4"
      onSubmit={async (event) => {
        event.preventDefault();
        setLoading(true);
        const form = new FormData(event.currentTarget);

        const res = await fetch("/api/auth/forgot-password", {
          method: "POST",
          headers: { "content-type": "application/json" },
          body: JSON.stringify({ email: form.get("email") }),
        });

        const json = (await res.json().catch(() => ({}))) as { message?: string };
        setMessage(json.message ?? "If an account exists, a reset link has been sent.");
        setLoading(false);
      }}
    >
      <div className="space-y-1.5">
        <label htmlFor="email" className="text-sm font-medium">
          Account email
        </label>
        <Input id="email" name="email" type="email" required autoComplete="email" placeholder="you@agency.com" />
      </div>
      <Button type="submit" className="w-full" size="lg" disabled={loading}>
        {loading ? "Sending link…" : "Send reset link"}
      </Button>
      {message ? (
        <p role="status" className="rounded-[var(--radius-sm)] bg-[color-mix(in_srgb,var(--success-foreground)_10%,transparent)] px-3.5 py-2.5 text-sm font-medium text-[var(--success-foreground)]">
          {message}
        </p>
      ) : null}
      <p className="text-sm text-[var(--muted-foreground)]">
        <Link href="/login" className="font-semibold text-[var(--primary)] hover:underline">
          Back to login
        </Link>
      </p>
    </form>
  );
}
