import Link from "next/link";
import {
  ArrowRight,
  CheckCircle2,
  Cpu,
  Gauge,
  Mail,
  MousePointerClick,
  Search,
  ShieldCheck,
  Sparkles,
  Target,
} from "lucide-react";
import { LandingHeader } from "@/components/layout/landing-header";
import { Logo } from "@/components/layout/logo";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { ScoreBar } from "@/components/ui/score-bar";
import { ScoreRing } from "@/components/ui/score-ring";

const analyzeCards = [
  {
    icon: MousePointerClick,
    title: "Conversion leaks",
    body: "Click-to-call, contact paths, calls to action and broken internal links — the issues that quietly cost enquiries.",
  },
  {
    icon: Search,
    title: "SEO",
    body: "Metadata, indexability signals, heading structure, sitemap and crawl-readiness, checked from the live page.",
  },
  {
    icon: ShieldCheck,
    title: "Security signals",
    body: "HTTPS and externally verifiable security-header coverage — what a visitor's browser actually receives.",
  },
  {
    icon: CheckCircle2,
    title: "Accessibility",
    body: "Automated semantic checks with clear boundaries on what still needs a manual review.",
  },
  {
    icon: Cpu,
    title: "Technology stack",
    body: "Framework, CMS, analytics and infrastructure signals detected from the site itself.",
  },
  {
    icon: Sparkles,
    title: "AI readiness",
    body: "Structured data and FAQ content, so Google and AI assistants can understand and recommend the business.",
  },
];

const steps = [
  { title: "Enter a prospect URL", body: "Any public website. We validate the target before scanning." },
  { title: "We check it live", body: "Conversion, SEO, security, accessibility, tech and AI-readiness checks run against the real page." },
  { title: "One major mistake", body: "The biggest enquiry-killing issue is picked first, with the evidence that proves it." },
  { title: "Scores + all findings", body: "An overall score, category scores and every finding with a plain-English fix." },
  { title: "Outreach draft ready", body: "A ready-to-edit email built only from the verified finding. You press send." },
];

const plans = [
  {
    name: "Free",
    price: "$0",
    period: "early access, available now",
    desc: "For trying Auditly Leads on real prospects.",
    features: ["Run live website audits", "One-major-mistake report", "Outreach email draft", "PDF report download"],
    cta: "Start free",
    href: "/register",
    highlighted: true,
  },
  {
    name: "Solo",
    price: "$19",
    period: "/month · planned",
    desc: "For freelance web designers winning redesign clients.",
    features: ["Higher monthly audit allowance (planned)", "White-label reports (planned)", "Lead-capture widget (planned)", "Everything in Free"],
    cta: "Join early access",
    href: "/register",
    highlighted: false,
  },
  {
    name: "Agency",
    price: "$39",
    period: "/month · planned",
    desc: "For small agencies running outreach at volume.",
    features: ["Highest audit allowance (planned)", "Multiple brands (planned)", "Monthly re-checks (planned)", "Everything in Solo"],
    cta: "Join early access",
    href: "/register",
    highlighted: false,
  },
];

const faqs = [
  {
    q: "Are the scores AI-generated?",
    a: "No. Scores are computed from deterministic, weighted checks against the live page. The same page checked twice gives the same result.",
  },
  {
    q: "Does Auditly invent findings?",
    a: "No. Every finding comes from fetched page evidence or a live same-site response — if we cannot verify it, we do not report it. That is what makes the outreach email safe to send.",
  },
  {
    q: "What is live today, and what is planned?",
    a: "Live today: live audits, the one-major-mistake report, category scores, all findings with fixes, the outreach draft, PDF download, audit history and the embeddable widget that sends visitors to run an audit. Planned for paid plans: white-label branding, plan allowances, monthly re-checks and widget lead capture. Billing is not open yet — early access is free.",
  },
  {
    q: "How does the lead widget work?",
    a: "Add one script tag to your site and visitors get a free-audit button that opens Auditly with their URL prefilled. Capturing those visitors as leads inside Auditly is planned for paid plans; today the widget starts the audit.",
  },
  {
    q: "Who is Auditly Leads for?",
    a: "Freelance web designers and small agencies who win redesign clients by showing a prospect one verified, major website mistake — instead of sending another generic pitch.",
  },
  {
    q: "Can I track a website over time?",
    a: "Yes. Every audit is saved to your account, and each website keeps its audit history so you can show score movement after a fix.",
  },
];

export default async function HomePage({ searchParams }: { searchParams: Promise<{ url?: string }> }) {
  const { url: prefillUrl } = await searchParams;

  return (
    <main className="min-h-dvh bg-[var(--background)] text-[var(--foreground)]">
      <LandingHeader />

      {/* Hero */}
      <section className="hero-glow">
        <div className="mx-auto grid w-full max-w-7xl items-center gap-10 px-4 pb-14 pt-12 sm:px-6 lg:grid-cols-[1.05fr_0.95fr] lg:px-8 lg:pb-20 lg:pt-20">
          <div className="rise-in min-w-0">
            <Badge tone="primary" dot className="text-left leading-snug">
              Early access · For freelance web designers &amp; small agencies
            </Badge>
            <h1 className="mt-5 text-[40px] font-bold leading-[1.06] tracking-tight sm:text-5xl lg:text-[56px]">
              Turn a prospect&apos;s website into{" "}
              <span className="text-gradient">one major mistake</span>{" they can’t ignore."}
            </h1>
            <p className="mt-5 max-w-xl text-base leading-relaxed text-[var(--muted-foreground)] sm:text-lg">
              Generic SEO scores don&apos;t win redesign clients. Auditly checks a prospect&apos;s site live,
              finds the biggest enquiry-killing issue, proves it with evidence, and drafts your outreach email.
            </p>

            <form action="/audits/new" {...({ toolname: "run_website_audit", tooldescription: "Run a free Auditly website audit for a URL and find its one major mistake" } as Record<string, string>)} className="mt-8 flex flex-col gap-3 sm:flex-row">
              <label htmlFor="url" className="sr-only">
                Prospect website URL
              </label>
              <Input
                id="url"
                name="url"
                type="url"
                defaultValue={prefillUrl ?? ""}
                placeholder="https://prospect-website.com"
                className="h-12 flex-1 text-base sm:text-[15px]"
                required
              />
              <Button type="submit" size="lg" className="shrink-0">
                Run audit <ArrowRight className="h-4 w-4" aria-hidden />
              </Button>
            </form>
            <p className="mt-3 text-[13px] text-[var(--muted-foreground)]">
              Free early-access account required — no card. Your audits stay private to you.
            </p>

            <ul className="mt-7 flex flex-wrap gap-x-5 gap-y-2 text-sm text-[var(--muted-foreground)]">
              {["Deterministic scoring", "Evidence-backed findings", "Outreach draft included"].map((item) => (
                <li key={item} className="flex items-center gap-1.5">
                  <CheckCircle2 className="h-4 w-4 text-[var(--accent)]" aria-hidden /> {item}
                </li>
              ))}
            </ul>
          </div>

          {/* Sample report preview (illustrative) */}
          <Card className="rise-in shadow-[var(--shadow-lg)] lg:rotate-1">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <p className="text-xs font-bold uppercase tracking-[0.14em] text-[var(--muted-foreground)]">
                  Audit report
                </p>
                <p className="mt-0.5 text-sm font-medium">prospect-website.com</p>
              </div>
              <Badge tone="warning">Sample report</Badge>
            </div>

            <div className="mt-5 flex flex-wrap items-center gap-5">
              <ScoreRing score={67} size={124} />
              <div className="min-w-0 flex-1 basis-52 space-y-3">
                <ScoreBar label="Performance" score={60} />
                <ScoreBar label="SEO" score={85} />
                <ScoreBar label="Accessibility" score={100} />
                <ScoreBar label="Security" score={40} />
              </div>
            </div>

            <div className="mt-6 rounded-[var(--radius-md)] border border-[color-mix(in_srgb,var(--danger-foreground)_30%,transparent)] bg-[color-mix(in_srgb,var(--danger-foreground)_7%,transparent)] p-4">
              <p className="flex items-center gap-2 text-xs font-bold uppercase tracking-[0.12em] text-[var(--danger-foreground)]">
                <Target className="h-4 w-4" aria-hidden /> The one major mistake
              </p>
              <p className="mt-2 text-[15px] font-semibold">No clear way to contact the business</p>
              <p className="mt-1 text-sm leading-relaxed text-[var(--muted-foreground)]">
                Evidence: no email address, phone number, or contact form was found on the page.
              </p>
            </div>

            <p className="mt-4 flex items-center gap-2 text-sm text-[var(--muted-foreground)]">
              <Mail className="h-4 w-4 shrink-0 text-[var(--primary-text)]" aria-hidden />
              Outreach email drafted from this finding — ready to copy and send.
            </p>
          </Card>
        </div>
      </section>

      {/* What we analyze */}
      <section id="what-we-analyze" className="mx-auto w-full max-w-7xl px-4 py-14 sm:px-6 lg:px-8 lg:py-20">
        <p className="text-xs font-bold uppercase tracking-[0.18em] text-[var(--primary-text)]">What we analyze</p>
        <h2 className="mt-3 max-w-2xl text-3xl font-bold tracking-tight sm:text-4xl">
          Checks that map to lost enquiries, not vanity metrics
        </h2>
        <div className="mt-9 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {analyzeCards.map(({ icon: Icon, title, body }) => (
            <Card key={title} className="transition hover:-translate-y-0.5 hover:shadow-[var(--shadow-md)]">
              <span className="grid h-11 w-11 place-items-center rounded-[var(--radius-sm)] bg-[var(--primary-soft)] text-[var(--primary-text)]">
                <Icon className="h-5 w-5" aria-hidden />
              </span>
              <h3 className="mt-4 text-base font-semibold">{title}</h3>
              <p className="mt-1.5 text-sm leading-relaxed text-[var(--muted-foreground)]">{body}</p>
            </Card>
          ))}
        </div>
      </section>

      {/* How it works */}
      <section id="how-it-works" className="border-y border-[var(--border-subtle)] bg-[var(--surface)]/60">
        <div className="mx-auto w-full max-w-7xl px-4 py-14 sm:px-6 lg:px-8 lg:py-20">
          <p className="text-xs font-bold uppercase tracking-[0.18em] text-[var(--primary-text)]">How it works</p>
          <h2 className="mt-3 text-3xl font-bold tracking-tight sm:text-4xl">From URL to outreach in one pass</h2>
          <ol className="mt-9 grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
            {steps.map((step, index) => (
              <li key={step.title} className="surface p-5 shadow-[var(--shadow-sm)]">
                <p className="mono text-sm font-bold text-[var(--primary-text)]">0{index + 1}</p>
                <h3 className="mt-2.5 text-[15px] font-semibold leading-snug">{step.title}</h3>
                <p className="mt-1.5 text-sm leading-relaxed text-[var(--muted-foreground)]">{step.body}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* Lead widget */}
      <section id="lead-widget" className="mx-auto w-full max-w-7xl px-4 py-14 sm:px-6 lg:px-8 lg:py-20">
        <div className="grid items-center gap-8 lg:grid-cols-2">
          <div className="min-w-0">
            <p className="text-xs font-bold uppercase tracking-[0.18em] text-[var(--primary-text)]">Lead widget</p>
            <h2 className="mt-3 text-3xl font-bold tracking-tight sm:text-4xl">
              Put the free audit widget on your own site
            </h2>
            <p className="mt-4 max-w-xl leading-relaxed text-[var(--muted-foreground)]">
              One script tag adds a free-audit button to your website. Visitors enter their URL and land in
              Auditly with it prefilled, ready to run. Capturing those visitors as leads inside Auditly is
              planned for paid plans — today the widget starts the audit.
            </p>
            <ul className="mt-6 space-y-2.5 text-sm text-[var(--muted-foreground)]">
              {["One line of code, no build step", "Works on any website that allows a script tag", "Your brand name in the widget text"].map(
                (item) => (
                  <li key={item} className="flex items-start gap-2">
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[var(--accent)]" aria-hidden /> {item}
                  </li>
                ),
              )}
            </ul>
          </div>
          <div className="min-w-0">
            <div className="surface overflow-hidden shadow-[var(--shadow-md)]">
              <div className="flex items-center gap-2 border-b border-[var(--border-subtle)] bg-[var(--muted)]/60 px-4 py-3">
                <span className="h-2.5 w-2.5 rounded-full bg-rose-400" aria-hidden />
                <span className="h-2.5 w-2.5 rounded-full bg-amber-400" aria-hidden />
                <span className="h-2.5 w-2.5 rounded-full bg-emerald-400" aria-hidden />
                <span className="ml-2 text-xs text-[var(--muted-foreground)]">Add to your site</span>
              </div>
              <pre className="overflow-x-auto p-4 text-[13px] leading-relaxed sm:p-5">
                {`<script src="https://web-auditly.vercel.app/widget.js"\n        data-auditly data-brand="Your Agency"></script>`}
              </pre>
            </div>
            <p className="mt-3 flex items-center gap-2 text-[13px] text-[var(--muted-foreground)]">
              <Gauge className="h-4 w-4 shrink-0 text-[var(--primary-text)]" aria-hidden />
              The widget is live now — try it on your own portfolio first.
            </p>
          </div>
        </div>
      </section>

      {/* Pricing */}
      <section id="pricing" className="border-y border-[var(--border-subtle)] bg-[var(--surface)]/60">
        <div className="mx-auto w-full max-w-7xl px-4 py-14 sm:px-6 lg:px-8 lg:py-20">
          <p className="text-xs font-bold uppercase tracking-[0.18em] text-[var(--primary-text)]">Pricing</p>
          <h2 className="mt-3 text-3xl font-bold tracking-tight sm:text-4xl">Free while we validate</h2>
          <p className="mt-3 max-w-2xl leading-relaxed text-[var(--muted-foreground)]">
            Auditly Leads is in early access and billing is not open yet. Paid plans below show the intended
            pricing — features marked &ldquo;planned&rdquo; are not built yet and will not be charged for until
            they are.
          </p>
          <div className="mt-9 grid gap-4 md:grid-cols-3">
            {plans.map((plan) => (
              <Card
                key={plan.name}
                className={
                  plan.highlighted
                    ? "relative border-[var(--primary)]/50 shadow-[var(--shadow-lg)] ring-1 ring-[var(--primary)]/40"
                    : undefined
                }
              >
                {plan.highlighted ? (
                  <Badge tone="primary" className="absolute -top-3 left-5">
                    Available now
                  </Badge>
                ) : null}
                <h3 className="text-lg font-semibold">{plan.name}</h3>
                <p className="mt-3 flex flex-wrap items-baseline gap-x-2">
                  <span className="mono text-4xl font-bold tracking-tight">{plan.price}</span>
                  <span className="text-sm text-[var(--muted-foreground)]">{plan.period}</span>
                </p>
                <p className="mt-2 text-sm text-[var(--muted-foreground)]">{plan.desc}</p>
                <ul className="mt-5 space-y-2.5 text-sm">
                  {plan.features.map((feature) => (
                    <li key={feature} className="flex items-start gap-2">
                      <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[var(--accent)]" aria-hidden />
                      <span className="min-w-0">{feature}</span>
                    </li>
                  ))}
                </ul>
                <Link
                  href={plan.href}
                  className={
                    plan.highlighted
                      ? "mt-6 inline-flex min-h-11 w-full items-center justify-center rounded-[var(--radius-sm)] bg-gradient-to-r from-[var(--primary)] to-[#7c3aed] px-4 text-sm font-semibold text-white shadow-[0_6px_20px_rgba(79,70,229,0.35)] transition hover:brightness-110"
                      : "mt-6 inline-flex min-h-11 w-full items-center justify-center rounded-[var(--radius-sm)] border border-[var(--border)] bg-[var(--surface-elevated)] px-4 text-sm font-semibold transition hover:bg-[var(--surface-hover)]"
                  }
                >
                  {plan.cta}
                </Link>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section id="faq" className="mx-auto w-full max-w-4xl px-4 py-14 sm:px-6 lg:py-20">
        <p className="text-xs font-bold uppercase tracking-[0.18em] text-[var(--primary-text)]">FAQ</p>
        <h2 className="mt-3 text-3xl font-bold tracking-tight sm:text-4xl">Straight answers</h2>
        <div className="mt-8 space-y-3">
          {faqs.map((item) => (
            <details key={item.q} className="surface group p-5 shadow-[var(--shadow-sm)] sm:p-6">
              <summary className="flex min-h-11 cursor-pointer list-none items-center justify-between gap-4 text-[15px] font-semibold [&::-webkit-details-marker]:hidden">
                {item.q}
                <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-[var(--muted)] text-lg leading-none transition group-open:rotate-45" aria-hidden>
                  +
                </span>
              </summary>
              <p className="mt-3 text-sm leading-relaxed text-[var(--muted-foreground)]">{item.a}</p>
            </details>
          ))}
        </div>

        <div className="hero-glow surface mt-12 p-6 text-center shadow-[var(--shadow-md)] sm:p-10">
          <h2 className="text-2xl font-bold tracking-tight sm:text-3xl">
            Find your next client&apos;s <span className="text-gradient">major mistake</span>
          </h2>
          <p className="mx-auto mt-3 max-w-xl text-sm leading-relaxed text-[var(--muted-foreground)] sm:text-base">
            Create a free early-access account and run your first audit on a real prospect today.
          </p>
          <Link
            href="/register"
            className="mt-6 inline-flex min-h-12 items-center gap-2 rounded-[var(--radius-sm)] bg-gradient-to-r from-[var(--primary)] to-[#7c3aed] px-6 text-[15px] font-semibold text-white shadow-[0_6px_20px_rgba(79,70,229,0.35)] transition hover:brightness-110"
          >
            Start free <ArrowRight className="h-4 w-4" aria-hidden />
          </Link>
        </div>
      </section>

      <footer className="border-t border-[var(--border-subtle)]">
        <div className="mx-auto flex w-full max-w-7xl flex-col items-start justify-between gap-6 px-4 py-10 sm:px-6 md:flex-row md:items-center lg:px-8">
          <div>
            <Logo />
            <p className="mt-2 max-w-sm text-sm text-[var(--muted-foreground)]">
              One major website mistake, proven with evidence — for designers and agencies who sell redesigns.
            </p>
          </div>
          <nav className="flex flex-wrap gap-x-5 gap-y-2 text-sm font-medium text-[var(--muted-foreground)]" aria-label="Footer">
            <a href="#what-we-analyze" className="py-1.5 hover:text-[var(--foreground)]">What we analyze</a>
            <a href="#how-it-works" className="py-1.5 hover:text-[var(--foreground)]">How it works</a>
            <a href="#pricing" className="py-1.5 hover:text-[var(--foreground)]">Pricing</a>
            <a href="#faq" className="py-1.5 hover:text-[var(--foreground)]">FAQ</a>
            <Link href="/login" className="py-1.5 hover:text-[var(--foreground)]">Sign in</Link>
            <Link href="/register" className="py-1.5 hover:text-[var(--foreground)]">Start free</Link>
          </nav>
        </div>
      </footer>
    </main>
  );
}
