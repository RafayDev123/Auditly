import { eq } from "drizzle-orm";
import { Mail, ShieldCheck, User } from "lucide-react";
import { db } from "@/db";
import { subscriptions } from "@/db/schema";
import { requireUser } from "@/lib/auth/server";
import { LogoutButton } from "@/components/layout/logout-button";
import { ThemeToggle } from "@/components/layout/theme-toggle";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { PageHeader } from "@/components/ui/page";

export default async function SettingsPage() {
  const user = await requireUser();
  const [subscription] = await db
    .select({ plan: subscriptions.plan, status: subscriptions.status })
    .from(subscriptions)
    .where(eq(subscriptions.userId, user.userId))
    .limit(1);

  return (
    <div className="space-y-6">
      <PageHeader title="Settings" description="Your account and workspace preferences." />

      <div className="grid gap-4 lg:grid-cols-2">
        <Card>
          <h2 className="text-base font-semibold">Your workspace</h2>
          <dl className="mt-5 space-y-4 text-sm">
            <div className="flex items-center gap-3">
              <span className="grid h-10 w-10 shrink-0 place-items-center rounded-[var(--radius-sm)] bg-[var(--primary-soft)] text-[var(--primary)]">
                <User className="h-5 w-5" aria-hidden />
              </span>
              <div className="min-w-0">
                <dt className="text-xs font-medium uppercase tracking-wide text-[var(--muted-foreground)]">Name</dt>
                <dd className="truncate font-medium">{user.fullName}</dd>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <span className="grid h-10 w-10 shrink-0 place-items-center rounded-[var(--radius-sm)] bg-[var(--primary-soft)] text-[var(--primary)]">
                <Mail className="h-5 w-5" aria-hidden />
              </span>
              <div className="min-w-0">
                <dt className="text-xs font-medium uppercase tracking-wide text-[var(--muted-foreground)]">Email</dt>
                <dd className="break-all font-medium">{user.email}</dd>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <span className="grid h-10 w-10 shrink-0 place-items-center rounded-[var(--radius-sm)] bg-[var(--primary-soft)] text-[var(--primary)]">
                <ShieldCheck className="h-5 w-5" aria-hidden />
              </span>
              <div className="min-w-0">
                <dt className="text-xs font-medium uppercase tracking-wide text-[var(--muted-foreground)]">Plan</dt>
                <dd className="mt-1">
                  <Badge tone="success" dot>
                    {subscription?.plan ?? "free"} · {subscription?.status ?? "active"} · early access
                  </Badge>
                </dd>
              </div>
            </div>
          </dl>
          <p className="mt-5 border-t border-[var(--border-subtle)] pt-4 text-[13px] leading-relaxed text-[var(--muted-foreground)]">
            Your audits and reports are private to this account. Nobody else can open your dashboard.
          </p>
        </Card>

        <div className="space-y-4">
          <Card className="flex flex-wrap items-center justify-between gap-4">
            <div className="min-w-0">
              <h2 className="text-base font-semibold">Appearance</h2>
              <p className="mt-0.5 text-sm text-[var(--muted-foreground)]">Switch between light and dark theme.</p>
            </div>
            <ThemeToggle />
          </Card>

          <Card className="flex flex-wrap items-center justify-between gap-4">
            <div className="min-w-0">
              <h2 className="text-base font-semibold">Sign out</h2>
              <p className="mt-0.5 text-sm text-[var(--muted-foreground)]">
                End this session on this device. Your audits stay saved.
              </p>
            </div>
            <LogoutButton />
          </Card>
        </div>
      </div>
    </div>
  );
}
