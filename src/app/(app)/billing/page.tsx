import { eq } from "drizzle-orm";
import { CheckCircle2, Sparkles } from "lucide-react";
import { db } from "@/db";
import { subscriptions } from "@/db/schema";
import { requireUser } from "@/lib/auth/server";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { PageHeader } from "@/components/ui/page";
import { cn } from "@/lib/utils";

const plans = [
  {
    key: "free",
    name: "Free",
    price: "$0",
    period: "early access",
    desc: "Everything that is live today, free while we validate.",
    features: ["Live website audits", "One-major-mistake report", "Outreach email drafts", "PDF report download", "Audit history"],
  },
  {
    key: "pro",
    name: "Solo",
    price: "$19",
    period: "/month · planned",
    desc: "For freelance web designers. Billing is not open yet.",
    features: ["Higher monthly audit allowance (planned)", "White-label reports (planned)", "Lead-capture widget (planned)", "Everything in Free"],
  },
  {
    key: "agency",
    name: "Agency",
    price: "$39",
    period: "/month · planned",
    desc: "For small agencies. Billing is not open yet.",
    features: ["Highest audit allowance (planned)", "Multiple brands (planned)", "Monthly re-checks (planned)", "Everything in Solo"],
  },
] as const;

export default async function BillingPage() {
  const user = await requireUser();
  const [subscription] = await db
    .select({ plan: subscriptions.plan, status: subscriptions.status })
    .from(subscriptions)
    .where(eq(subscriptions.userId, user.userId))
    .limit(1);
  const currentPlan = subscription?.plan ?? "free";

  return (
    <div className="space-y-6">
      <PageHeader
        title="Billing"
        description="Auditly Leads is in early access — there is nothing to pay today, and no card is stored."
      />

      <Card className="flex flex-wrap items-center gap-4">
        <span className="grid h-11 w-11 shrink-0 place-items-center rounded-[var(--radius-sm)] bg-[var(--primary-soft)] text-[var(--primary)]">
          <Sparkles className="h-5 w-5" aria-hidden />
        </span>
        <div className="min-w-0 flex-1 basis-64">
          <h2 className="text-base font-semibold">You are on the Free early-access plan</h2>
          <p className="mt-0.5 text-sm leading-relaxed text-[var(--muted-foreground)]">
            Paid Solo ($19/mo) and Agency ($39/mo) plans open only after validation, with the planned features
            built. Nothing will be charged without you choosing a plan first.
          </p>
        </div>
        <Badge tone="success" dot>
          {currentPlan} · {subscription?.status ?? "active"}
        </Badge>
      </Card>

      <div className="grid gap-4 md:grid-cols-3">
        {plans.map((plan) => {
          const isCurrent = plan.key === currentPlan;
          return (
            <Card
              key={plan.key}
              className={cn(
                "relative",
                isCurrent && "border-[var(--primary)]/50 shadow-[var(--shadow-lg)] ring-1 ring-[var(--primary)]/40",
              )}
            >
              {isCurrent ? (
                <Badge tone="primary" className="absolute -top-3 left-5">
                  Current plan
                </Badge>
              ) : null}
              <h2 className="text-lg font-semibold">{plan.name}</h2>
              <p className="mt-3 flex flex-wrap items-baseline gap-x-2">
                <span className="mono text-4xl font-bold tracking-tight">{plan.price}</span>
                <span className="text-sm text-[var(--muted-foreground)]">{plan.period}</span>
              </p>
              <p className="mt-2 text-sm leading-relaxed text-[var(--muted-foreground)]">{plan.desc}</p>
              <ul className="mt-5 space-y-2.5 text-sm">
                {plan.features.map((feature) => (
                  <li key={feature} className="flex items-start gap-2">
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[var(--accent)]" aria-hidden />
                    <span className="min-w-0">{feature}</span>
                  </li>
                ))}
              </ul>
              <p className="mt-6 rounded-[var(--radius-sm)] bg-[var(--muted)] px-3.5 py-2.5 text-center text-[13px] font-medium text-[var(--muted-foreground)]">
                {isCurrent ? "Active now — no payment needed" : "Not open yet — no checkout"}
              </p>
            </Card>
          );
        })}
      </div>
    </div>
  );
}
