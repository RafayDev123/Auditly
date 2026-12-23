import type { ReactNode } from "react";
import Link from "next/link";
import { ArrowLeft, CheckCircle2, Mail, ShieldCheck, Target } from "lucide-react";
import { Logo } from "@/components/layout/logo";
import { ThemeToggle } from "@/components/layout/theme-toggle";

const points = [
  { icon: Target, text: "One major mistake per prospect, proven with live evidence" },
  { icon: Mail, text: "Outreach email drafted from the verified finding" },
  { icon: ShieldCheck, text: "Deterministic scores — findings are never invented" },
];

export function AuthShell({
  title,
  description,
  children,
}: {
  title: string;
  description: string;
  children: ReactNode;
}) {
  return (
    <main className="hero-glow grid min-h-dvh lg:grid-cols-[1.05fr_1fr]">
      <section className="relative hidden flex-col justify-between overflow-hidden p-10 lg:flex xl:p-14">
        <Logo />
        <div className="max-w-lg">
          <p className="text-xs font-bold uppercase tracking-[0.18em] text-[var(--primary)]">
            For freelance web designers &amp; small agencies
          </p>
          <h2 className="mt-4 text-4xl font-bold leading-[1.12] tracking-tight xl:text-5xl">
            Turn a prospect&apos;s website into <span className="text-gradient">one major mistake</span>
            {" they can’t ignore."}
          </h2>
          <ul className="mt-8 space-y-3.5">
            {points.map(({ icon: Icon, text }) => (
              <li key={text} className="flex items-start gap-3 text-[15px] text-[var(--muted-foreground)]">
                <span className="mt-0.5 grid h-6 w-6 shrink-0 place-items-center rounded-full bg-[var(--primary-soft)] text-[var(--primary)]">
                  <Icon className="h-3.5 w-3.5" aria-hidden />
                </span>
                {text}
              </li>
            ))}
          </ul>
        </div>
        <p className="flex items-center gap-2 text-sm text-[var(--muted-foreground)]">
          <CheckCircle2 className="h-4 w-4 text-[var(--accent)]" aria-hidden />
          Early access — free to start, no card required.
        </p>
      </section>

      <section className="flex min-w-0 flex-col px-4 py-5 sm:px-8 lg:justify-center lg:py-10">
        <div className="mx-auto flex w-full max-w-md items-center justify-between lg:hidden">
          <Logo />
          <ThemeToggle />
        </div>
        <div className="rise-in mx-auto mt-8 w-full max-w-md lg:mt-0">
          <Link
            href="/"
            className="inline-flex min-h-11 items-center gap-1.5 text-sm font-medium text-[var(--muted-foreground)] transition hover:text-[var(--foreground)]"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden /> Back to Auditly
          </Link>
          <div className="surface mt-2 p-6 shadow-[var(--shadow-md)] sm:p-8">
            <h1 className="text-2xl font-bold tracking-tight">{title}</h1>
            <p className="mt-2 text-sm leading-relaxed text-[var(--muted-foreground)]">{description}</p>
            <div className="mt-6">{children}</div>
          </div>
          <p className="mt-5 text-center text-xs text-[var(--muted-foreground)]">
            Auditly Leads is in early access. Your audits stay private to your account.
          </p>
        </div>
      </section>
    </main>
  );
}
