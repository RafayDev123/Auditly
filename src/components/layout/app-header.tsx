import Link from "next/link";
import { Plus } from "lucide-react";
import { CommandMenu } from "@/components/layout/command-menu";
import { Logo } from "@/components/layout/logo";
import { LogoutButton } from "@/components/layout/logout-button";
import { MobileNav } from "@/components/layout/mobile-nav";
import { ThemeToggle } from "@/components/layout/theme-toggle";

function initials(name: string) {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join("") || "A";
}

export function AppHeader({ userName, userEmail }: { userName: string; userEmail: string }) {
  return (
    <header className="sticky top-0 z-30 border-b border-[var(--border-subtle)] bg-[color-mix(in_srgb,var(--background)_86%,transparent)] px-4 py-3 backdrop-blur-xl sm:px-6">
      <div className="mx-auto flex w-full max-w-7xl items-center justify-between gap-2 sm:gap-3">
        <div className="flex min-w-0 items-center gap-2">
          <MobileNav />
          <span className="lg:hidden">
            <Logo href="/dashboard" />
          </span>
        </div>

        <div className="flex shrink-0 items-center gap-2">
          <CommandMenu />
          <Link
            href="/audits/new"
            className="hidden min-h-11 items-center gap-1.5 rounded-[var(--radius-sm)] bg-gradient-to-r from-[var(--primary)] to-[#7c3aed] px-4 text-sm font-semibold text-white shadow-[0_6px_20px_rgba(79,70,229,0.35)] transition hover:brightness-110 sm:inline-flex lg:hidden"
          >
            <Plus className="h-4 w-4" aria-hidden /> New audit
          </Link>
          <ThemeToggle />
          <div className="hidden items-center gap-2.5 pl-1 md:flex" title={userEmail}>
            <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-gradient-to-br from-[var(--primary)] to-[#9333ea] text-[13px] font-bold text-white">
              {initials(userName)}
            </span>
            <span className="hidden min-w-0 xl:block">
              <span className="block max-w-40 truncate text-sm font-semibold leading-tight">{userName}</span>
              <span className="block max-w-40 truncate text-xs leading-tight text-[var(--muted-foreground)]">
                {userEmail}
              </span>
            </span>
          </div>
          <LogoutButton />
        </div>
      </div>
    </header>
  );
}
