"use client";

import Link from "next/link";
import { Menu, X } from "lucide-react";
import { useState } from "react";
import { Logo } from "@/components/layout/logo";
import { ThemeToggle } from "@/components/layout/theme-toggle";
import { cn } from "@/lib/utils";

const sections = [
  ["What we analyze", "#what-we-analyze"],
  ["How it works", "#how-it-works"],
  ["Lead widget", "#lead-widget"],
  ["Pricing", "#pricing"],
  ["FAQ", "#faq"],
] as const;

export function LandingHeader() {
  const [open, setOpen] = useState(false);

  return (
    <header className="sticky top-0 z-40 border-b border-[var(--border-subtle)] bg-[color-mix(in_srgb,var(--background)_86%,transparent)] backdrop-blur-xl">
      <div className="mx-auto flex w-full max-w-7xl items-center justify-between gap-3 px-4 py-2.5 sm:px-6 lg:px-8">
        <Logo />
        <nav className="hidden items-center gap-1 text-sm font-medium text-[var(--muted-foreground)] lg:flex" aria-label="Sections">
          {sections.map(([label, href]) => (
            <a
              key={href}
              href={href}
              className="rounded-[var(--radius-sm)] px-3 py-2.5 transition hover:bg-[var(--surface-hover)] hover:text-[var(--foreground)]"
            >
              {label}
            </a>
          ))}
        </nav>
        <div className="flex shrink-0 items-center gap-2">
          <ThemeToggle />
          <Link
            href="/login"
            className="hidden min-h-11 items-center rounded-[var(--radius-sm)] px-3.5 text-sm font-semibold transition hover:bg-[var(--surface-hover)] sm:inline-flex"
          >
            Sign in
          </Link>
          <Link
            href="/register"
            className="hidden min-h-11 items-center rounded-[var(--radius-sm)] bg-gradient-to-r from-[var(--primary)] to-[#7c3aed] px-4 text-sm font-semibold text-white shadow-[0_6px_20px_rgba(79,70,229,0.35)] transition hover:brightness-110 sm:inline-flex"
          >
            Start free
          </Link>
          <button
            type="button"
            aria-label={open ? "Close menu" : "Open menu"}
            aria-expanded={open}
            onClick={() => setOpen((value) => !value)}
            className="grid h-11 w-11 place-items-center rounded-[var(--radius-sm)] border border-[var(--border)] bg-[var(--surface)] transition hover:bg-[var(--surface-hover)] lg:hidden"
          >
            {open ? <X className="h-5 w-5" aria-hidden /> : <Menu className="h-5 w-5" aria-hidden />}
          </button>
        </div>
      </div>

      <div className={cn("border-t border-[var(--border-subtle)] lg:hidden", open ? "block" : "hidden")}>
        <nav className="mx-auto w-full max-w-7xl space-y-1 px-4 py-3 sm:px-6" aria-label="Sections">
          {sections.map(([label, href]) => (
            <a
              key={href}
              href={href}
              onClick={() => setOpen(false)}
              className="flex min-h-11 items-center rounded-[var(--radius-sm)] px-3 text-[15px] font-medium transition hover:bg-[var(--surface-hover)]"
            >
              {label}
            </a>
          ))}
          <div className="grid grid-cols-2 gap-2 pt-2 sm:hidden">
            <Link
              href="/login"
              className="inline-flex min-h-11 items-center justify-center rounded-[var(--radius-sm)] border border-[var(--border)] bg-[var(--surface)] text-sm font-semibold"
            >
              Sign in
            </Link>
            <Link
              href="/register"
              className="inline-flex min-h-11 items-center justify-center rounded-[var(--radius-sm)] bg-gradient-to-r from-[var(--primary)] to-[#7c3aed] text-sm font-semibold text-white"
            >
              Start free
            </Link>
          </div>
        </nav>
      </div>
    </header>
  );
}
