"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

export function ResetPasswordForm({ token }: { token: string }) {
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  return (
    <form
      className="space-y-4"
      onSubmit={async (event) => {
        event.preventDefault();
        setLoading(true);
        setError(null);
        const form = new FormData(event.currentTarget);

        const res = await fetch("/api/auth/reset-password", {
          method: "POST",
          headers: { "content-type": "application/json" },
          body: JSON.stringify({ token, password: form.get("password") }),
        });

        if (!res.ok) {
          const json = (await res.json().catch(() => ({}))) as { error?: string };
          setError(json.error ?? "Unable to reset password.");
          setLoading(false);
          return;
        }

        setMessage("Password reset complete. You can sign in now.");
        setLoading(false);
      }}
    >
      <div className="space-y-1.5">
        <label htmlFor="password" className="text-sm font-medium">
          New password
        </label>
        <Input id="password" name="password" type="password" required autoComplete="new-password" placeholder="At least 8 characters" />
      </div>
      <Button type="submit" className="w-full" size="lg" disabled={loading}>
        {loading ? "Resetting…" : "Reset password"}
      </Button>
      {error ? (
        <p role="alert" className="rounded-[var(--radius-sm)] bg-[color-mix(in_srgb,var(--danger-foreground)_10%,transparent)] px-3.5 py-2.5 text-sm font-medium text-[var(--danger-foreground)]">
          {error}
        </p>
      ) : null}
      {message ? (
        <p role="status" className="rounded-[var(--radius-sm)] bg-[color-mix(in_srgb,var(--success-foreground)_10%,transparent)] px-3.5 py-2.5 text-sm font-medium text-[var(--success-foreground)]">
          {message}{" "}
          <a href="/login" className="font-semibold underline">Sign in</a>
        </p>
      ) : null}
    </form>
  );
}
