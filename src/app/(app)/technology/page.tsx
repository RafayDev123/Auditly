import { eq, sql } from "drizzle-orm";
import { Cpu } from "lucide-react";
import { db } from "@/db";
import { auditTechnologies, audits, websites } from "@/db/schema";
import { requireUser } from "@/lib/auth/server";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { EmptyState, NewAuditLink, PageHeader } from "@/components/ui/page";

export default async function TechnologyPage() {
  const user = await requireUser();

  const rows = await db
    .select({
      id: auditTechnologies.id,
      name: auditTechnologies.name,
      category: auditTechnologies.category,
      confidence: auditTechnologies.confidence,
      domain: websites.domain,
    })
    .from(auditTechnologies)
    .innerJoin(audits, eq(audits.id, auditTechnologies.auditId))
    .innerJoin(websites, eq(websites.id, audits.websiteId))
    .where(eq(audits.userId, user.userId))
    .orderBy(sql`${auditTechnologies.createdAt} desc`)
    .limit(200);

  // One card per technology + domain, newest detection wins.
  const seen = new Set<string>();
  const unique = rows.filter((row) => {
    const key = `${row.domain}::${row.name}`;
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });

  return (
    <div className="space-y-6">
      <PageHeader
        title="Technology stack"
        description="Frameworks, CMS, analytics and infrastructure detected across your audited websites."
        action={<NewAuditLink />}
      />

      {!unique.length ? (
        <Card className="p-0 sm:p-0">
          <EmptyState
            title="No technology detections yet"
            description="Run an audit and Auditly will list the stack it can verify from the live site."
            action={<NewAuditLink label="Run an audit" />}
          />
        </Card>
      ) : (
        <ul className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {unique.map((tech) => (
            <li key={tech.id}>
              <Card className="h-full transition hover:-translate-y-0.5 hover:shadow-[var(--shadow-md)]">
                <div className="flex items-start justify-between gap-3">
                  <span className="grid h-11 w-11 shrink-0 place-items-center rounded-[var(--radius-sm)] bg-[var(--primary-soft)] text-[var(--primary)]">
                    <Cpu className="h-5 w-5" aria-hidden />
                  </span>
                  <Badge tone={tech.confidence === "high" ? "success" : tech.confidence === "medium" ? "warning" : "neutral"}>
                    {tech.confidence} confidence
                  </Badge>
                </div>
                <h2 className="mt-4 break-words text-base font-semibold">{tech.name}</h2>
                <p className="mt-0.5 text-[13px] capitalize text-[var(--muted-foreground)]">{tech.category}</p>
                <p className="mt-3 truncate border-t border-[var(--border-subtle)] pt-3 text-[13px] text-[var(--muted-foreground)]" title={tech.domain}>
                  Seen on <span className="font-medium text-[var(--foreground)]">{tech.domain}</span>
                </p>
              </Card>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
