"use client";

import { useState } from "react";
import { LogOut } from "lucide-react";

export function LogoutButton() {
  const [loading, setLoading] = useState(false);

  return (
    <button
      type="button"
      aria-label="Sign out"
      title="Sign out"
      disabled={loading}
      className="grid h-11 w-11 shrink-0 place-items-center rounded-[var(--radius-sm)] border border-[var(--border)] bg-[var(--surface)] transition hover:bg-[var(--surface-hover)] disabled:opacity-60"
      onClick={async () => {
        setLoading(true);
        await fetch("/api/auth/logout", { method: "POST" }).catch(() => null);
        window.location.href = "/login";
      }}
    >
      <LogOut className="h-5 w-5" aria-hidden />
    </button>
  );
}
