import { count, desc, eq } from "drizzle-orm";
import { db } from "@/db";
import { audits, users, websites } from "@/db/schema";
import { requireSuperAdmin } from "@/lib/auth/server";

export const dynamic = "force-dynamic";

/**
 * Super-admin panel. Access is enforced server-side by requireSuperAdmin():
 * only the owner account (rafaysiddiqui713@gmail.com) can open this page;
 * any other signed-in user is redirected to their own dashboard and
 * signed-out visitors go to /login.
 */
export default async function AdminPage() {
  await requireSuperAdmin();

  const [[userCount], [websiteCount], [auditCount], allUsers, recentAudits] = await Promise.all([
    db.select({ value: count() }).from(users),
    db.select({ value: count() }).from(websites),
    db.select({ value: count() }).from(audits),
    db
      .select({ id: users.id, fullName: users.fullName, email: users.email, createdAt: users.createdAt })
      .from(users)
      .orderBy(desc(users.createdAt))
      .limit(100),
    db
      .select({
        id: audits.id,
        targetUrl: audits.targetUrl,
        status: audits.status,
        overallScore: audits.overallScore,
        createdAt: audits.createdAt,
        ownerEmail: users.email,
      })
      .from(audits)
      .innerJoin(users, eq(users.id, audits.userId))
      .orderBy(desc(audits.createdAt))
      .limit(25),
  ]);

  const stats = [
    { label: "Total users", value: userCount?.value ?? 0 },
    { label: "Websites tracked", value: websiteCount?.value ?? 0 },
    { label: "Audits run", value: auditCount?.value ?? 0 },
  ];

  return (
    <div className="space-y-8">
      <header>
        <h1 className="text-2xl font-bold tracking-tight">Super Admin</h1>
        <p className="mt-1 text-sm text-[var(--muted-foreground)]">
          Only your account can see this page. Everyone else is sent back to their own dashboard.
        </p>
      </header>

      <section className="grid gap-4 sm:grid-cols-3" aria-label="Totals">
        {stats.map((stat) => (
          <div
            key={stat.label}
            className="rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--surface)] p-5"
          >
            <p className="text-sm font-medium text-[var(--muted-foreground)]">{stat.label}</p>
            <p className="mt-1 text-3xl font-bold">{stat.value}</p>
          </div>
        ))}
      </section>

      <section aria-label="Users">
        <h2 className="text-lg font-semibold">Users</h2>
        <div className="mt-3 overflow-x-auto rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--surface)]">
          <table className="w-full min-w-[560px] text-left text-sm">
            <thead>
              <tr className="border-b border-[var(--border-subtle)] text-[var(--muted-foreground)]">
                <th className="px-4 py-3 font-medium">Name</th>
                <th className="px-4 py-3 font-medium">Email</th>
                <th className="px-4 py-3 font-medium">Joined</th>
              </tr>
            </thead>
            <tbody>
              {allUsers.map((u) => (
                <tr key={u.id} className="border-b border-[var(--border-subtle)] last:border-0">
                  <td className="px-4 py-3 font-medium">{u.fullName}</td>
                  <td className="px-4 py-3">{u.email}</td>
                  <td className="px-4 py-3 text-[var(--muted-foreground)]">
                    {u.createdAt ? new Date(u.createdAt).toLocaleDateString() : "—"}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section aria-label="Recent audits">
        <h2 className="text-lg font-semibold">Recent audits</h2>
        <div className="mt-3 overflow-x-auto rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--surface)]">
          <table className="w-full min-w-[640px] text-left text-sm">
            <thead>
              <tr className="border-b border-[var(--border-subtle)] text-[var(--muted-foreground)]">
                <th className="px-4 py-3 font-medium">Website</th>
                <th className="px-4 py-3 font-medium">Owner</th>
                <th className="px-4 py-3 font-medium">Status</th>
                <th className="px-4 py-3 font-medium">Score</th>
                <th className="px-4 py-3 font-medium">Date</th>
              </tr>
            </thead>
            <tbody>
              {recentAudits.map((a) => (
                <tr key={a.id} className="border-b border-[var(--border-subtle)] last:border-0">
                  <td className="max-w-[260px] truncate px-4 py-3 font-medium">{a.targetUrl}</td>
                  <td className="px-4 py-3">{a.ownerEmail}</td>
                  <td className="px-4 py-3 capitalize">{a.status}</td>
                  <td className="px-4 py-3">{a.overallScore ?? "—"}</td>
                  <td className="px-4 py-3 text-[var(--muted-foreground)]">
                    {a.createdAt ? new Date(a.createdAt).toLocaleDateString() : "—"}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
