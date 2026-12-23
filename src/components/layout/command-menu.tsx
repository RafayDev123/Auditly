"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { ArrowRight, Search } from "lucide-react";
import { navItems } from "@/components/layout/nav-items";

const commands = [
  { label: "New audit", hint: "Audit a prospect website", href: "/audits/new" },
  ...navItems.map((item) => ({ label: item.label, hint: "Go to page", href: item.href })),
];

export function CommandMenu() {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        setOpen((value) => !value);
      }
      if (event.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const openMenu = () => {
    setQuery("");
    setOpen(true);
  };

  const filtered = useMemo(
    () => commands.filter((command) => command.label.toLowerCase().includes(query.trim().toLowerCase())),
    [query],
  );

  return (
    <>
      <button
        type="button"
        aria-label="Open command menu"
        className="hidden min-h-11 items-center gap-2.5 rounded-[var(--radius-sm)] border border-[var(--border)] bg-[var(--surface)] px-3.5 text-sm text-[var(--muted-foreground)] transition hover:bg-[var(--surface-hover)] hover:text-[var(--foreground)] md:inline-flex"
        onClick={openMenu}
      >
        <Search className="h-4 w-4" aria-hidden />
        <span>Search or jump to…</span>
        <kbd className="mono rounded-md border border-[var(--border)] bg-[var(--muted)] px-1.5 py-0.5 text-[11px]">⌘K</kbd>
      </button>
      <button
        type="button"
        aria-label="Open command menu"
        className="grid h-11 w-11 shrink-0 place-items-center rounded-[var(--radius-sm)] border border-[var(--border)] bg-[var(--surface)] transition hover:bg-[var(--surface-hover)] md:hidden"
        onClick={openMenu}
      >
        <Search className="h-5 w-5" aria-hidden />
      </button>

      {open ? (
        <div className="fixed inset-0 z-50 p-4 pt-[10dvh]" role="dialog" aria-modal="true" aria-label="Command menu">
          <button
            type="button"
            aria-label="Close command menu"
            className="absolute inset-0 bg-black/55 backdrop-blur-[2px]"
            onClick={() => setOpen(false)}
          />
          <div className="surface rise-in relative mx-auto w-full max-w-xl overflow-hidden shadow-[var(--shadow-lg)]">
            <div className="flex items-center gap-3 border-b border-[var(--border-subtle)] px-4">
              <Search className="h-5 w-5 shrink-0 text-[var(--muted-foreground)]" aria-hidden />
              <input
                autoFocus
                ref={inputRef}
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="Jump to a page…"
                aria-label="Filter commands"
                className="h-14 w-full min-w-0 bg-transparent text-base outline-none placeholder:text-[var(--muted-foreground)]/70 sm:text-sm"
              />
              <kbd className="mono shrink-0 rounded-md border border-[var(--border)] bg-[var(--muted)] px-1.5 py-0.5 text-[11px] text-[var(--muted-foreground)]">
                esc
              </kbd>
            </div>
            <nav className="max-h-[55dvh] overflow-y-auto p-2" aria-label="Commands">
              {filtered.map((command) => (
                <Link
                  key={`${command.label}-${command.href}`}
                  href={command.href}
                  onClick={() => setOpen(false)}
                  className="group flex min-h-11 items-center justify-between gap-3 rounded-[var(--radius-sm)] px-3 py-2 text-sm transition hover:bg-[var(--surface-hover)]"
                >
                  <span>
                    <span className="font-medium">{command.label}</span>
                    <span className="ml-2 text-xs text-[var(--muted-foreground)]">{command.hint}</span>
                  </span>
                  <ArrowRight className="h-4 w-4 shrink-0 text-[var(--muted-foreground)] opacity-0 transition group-hover:opacity-100" aria-hidden />
                </Link>
              ))}
              {!filtered.length ? (
                <p className="px-3 py-6 text-center text-sm text-[var(--muted-foreground)]">No matching page.</p>
              ) : null}
            </nav>
          </div>
        </div>
      ) : null}
    </>
  );
}
