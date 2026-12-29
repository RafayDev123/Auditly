"use client";

import Link from "next/link";
import { useState } from "react";
import { Eye, EyeOff } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

export function LoginForm() {
  const [show, setShow] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  return (
    <form
      className="space-y-4"
      onSubmit={async (event) => {
        event.preventDefault();
        setLoading(true);
        setError(null);
        const form = new FormData(event.currentTarget);

        const res = await fetch("/api/auth/login", {
          method: "POST",
          headers: { "content-type": "application/json" },
          body: JSON.stringify({
            email: form.get("email"),
            password: form.get("password"),
          }),
        });

        if (!res.ok) {
          const json = (await res.json().catch(() => ({}))) as { error?: string };
          setError(json.error ?? "Unable to sign in.");
          setLoading(false);
          return;
        }

        window.location.href = "/dashboard";
      }}
    >
      <div className="space-y-1.5">
        <label htmlFor="email" className="text-sm font-medium">
          Email
        </label>
        <Input id="email" name="email" type="email" required autoComplete="email" placeholder="you@agency.com" />
      </div>

      <div className="space-y-1.5">
        <label htmlFor="password" className="text-sm font-medium">
          Password
        </label>
        <div className="relative">
          <Input id="password" name="password" type={show ? "text" : "password"} required autoComplete="current-password" placeholder="Your password" className="pr-11" />
          <button
            type="button"
            aria-label={show ? "Hide password" : "Show password"}
            className="absolute right-1 top-1/2 grid h-9 w-9 -translate-y-1/2 place-items-center rounded-lg text-[var(--muted-foreground)] transition hover:bg-[var(--surface-hover)] hover:text-[var(--foreground)]"
            onClick={() => setShow((v) => !v)}
          >
            {show ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
          </button>
        </div>
      </div>

      {error ? (
        <p role="alert" className="rounded-[var(--radius-sm)] bg-[color-mix(in_srgb,var(--danger-foreground)_10%,transparent)] px-3.5 py-2.5 text-sm font-medium text-[var(--danger-foreground)]">
          {error}
        </p>
      ) : null}

      <Button type="submit" className="w-full" size="lg" disabled={loading}>
        {loading ? "Signing in…" : "Sign in"}
      </Button>

      <div className="flex items-center gap-3 text-xs text-[var(--muted-foreground)]" aria-hidden>
        <span className="h-px flex-1 bg-[var(--border-subtle)]" /> or <span className="h-px flex-1 bg-[var(--border-subtle)]" />
      </div>

      <Button type="button" variant="secondary" size="lg" className="w-full" onClick={() => (window.location.href = "/api/auth/google")}>
        Continue with Google
      </Button>

      <div className="flex flex-wrap items-center justify-between gap-2 text-sm text-[var(--muted-foreground)]">
        <Link href="/forgot-password" className="hover:text-[var(--foreground)]">
          Forgot password?
        </Link>
        <Link href="/register" className="font-semibold text-[var(--primary)] hover:underline">
          Create account
        </Link>
      </div>
    </form>
  );
}
