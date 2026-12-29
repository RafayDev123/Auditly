"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Plus, ShieldCheck, Sparkles } from "lucide-react";
import { Logo } from "@/components/layout/logo";
import { isNavActive, navItems } from "@/components/layout/nav-items";
import { cn } from "@/lib/utils";

export function Sidebar({ showAdmin = false }: { showAdmin?: boolean }) {
  const pathname = usePathname();

  return (
    <aside className="sticky top-0 hidden h-dvh w-64 shrink-0 flex-col border-r border-[var(--border-subtle)] bg-[var(--surface)]/80 px-4 py-5 backdrop-blur lg:flex xl:w-72">
      <Logo href="/dashboard" className="px-2" />

      <Link
        href="/audits/new"
        className="mt-7 inline-flex min-h-11 items-center justify-center gap-2 rounded-[var(--radius-sm)] bg-gradient-to-r from-[var(--primary)] to-[#7c3aed] px-4 text-sm font-semibold text-white shadow-[0_6px_20px_rgba(79,70,229,0.35)] transition hover:brightness-110 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--primary)]"
      >
        <Plus className="h-4 w-4" aria-hidden /> New audit
      </Link>

      <nav className="mt-7 flex-1 space-y-1" aria-label="Primary">
        {navItems.map(({ label, href, icon: Icon }) => {
          const active = isNavActive(pathname, href);
          return (
            <Link
              key={href}
              href={href}
              aria-current={active ? "page" : undefined}
              className={cn(
                "flex min-h-11 items-center gap-3 rounded-[var(--radius-sm)] px-3 text-sm font-medium transition",
                active
                  ? "bg-[var(--primary-soft)] text-[var(--primary)] dark:text-[#a5b4fc]"
                  : "text-[var(--muted-foreground)] hover:bg-[var(--surface-hover)] hover:text-[var(--foreground)]",
              )}
            >
              <Icon className="h-[18px] w-[18px] shrink-0" aria-hidden />
              {label}
            </Link>
          );
        })}
        {showAdmin ? (
          <Link
            href="/admin"
            aria-current={pathname === "/admin" ? "page" : undefined}
            className={cn(
              "flex min-h-11 items-center gap-3 rounded-[var(--radius-sm)] px-3 text-sm font-medium transition",
              pathname === "/admin"
                ? "bg-[var(--primary-soft)] text-[var(--primary)] dark:text-[#a5b4fc]"
                : "text-[var(--muted-foreground)] hover:bg-[var(--surface-hover)] hover:text-[var(--foreground)]",
            )}
          >
            <ShieldCheck className="h-[18px] w-[18px] shrink-0" aria-hidden />
            Super Admin
          </Link>
        ) : null}
      </nav>

      <div className="rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--muted)]/60 p-4">
        <p className="flex items-center gap-2 text-sm font-semibold">
          <Sparkles className="h-4 w-4 text-[var(--primary)]" aria-hidden /> Early access
        </p>
        <p className="mt-1.5 text-[13px] leading-relaxed text-[var(--muted-foreground)]">
          Audits, major-mistake reports and outreach drafts are live. Paid plans open after validation.
        </p>
        <Link href="/billing" className="mt-2.5 inline-block text-[13px] font-semibold text-[var(--primary)] hover:underline">
          See plans
        </Link>
      </div>
    </aside>
  );
}
