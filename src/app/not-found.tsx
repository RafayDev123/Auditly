import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Logo } from "@/components/layout/logo";

export default function NotFound() {
  return (
    <main className="hero-glow grid min-h-dvh place-items-center px-4 py-10">
      <div className="w-full max-w-md text-center">
        <div className="flex justify-center">
          <Logo />
        </div>
        <p className="mono mt-10 text-6xl font-bold tracking-tight">
          4<span className="text-gradient">0</span>4
        </p>
        <h1 className="mt-3 text-2xl font-bold tracking-tight">This page could not be found</h1>
        <p className="mt-2 text-sm leading-relaxed text-[var(--muted-foreground)]">
          The audit or page you are looking for may have moved, or it belongs to another account.
        </p>
        <div className="mt-7 flex flex-col justify-center gap-3 sm:flex-row">
          <Link
            href="/dashboard"
            className="inline-flex min-h-11 items-center justify-center gap-2 rounded-[var(--radius-sm)] bg-gradient-to-r from-[var(--primary)] to-[#7c3aed] px-5 text-sm font-semibold text-white shadow-[0_6px_20px_rgba(79,70,229,0.35)] transition hover:brightness-110"
          >
            Go to dashboard <ArrowRight className="h-4 w-4" aria-hidden />
          </Link>
          <Link
            href="/"
            className="inline-flex min-h-11 items-center justify-center rounded-[var(--radius-sm)] border border-[var(--border)] bg-[var(--surface)] px-5 text-sm font-semibold transition hover:bg-[var(--surface-hover)]"
          >
            Back to homepage
          </Link>
        </div>
      </div>
    </main>
  );
}
