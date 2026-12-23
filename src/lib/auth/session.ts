import crypto from "node:crypto";
import { cookies } from "next/headers";
import { and, eq, gt } from "drizzle-orm";
import { db } from "@/db";
import { audits, authSessions, notifications, subscriptions, users, websites } from "@/db/schema";

const SESSION_COOKIE = "wa_session";

/**
 * Before real auth was enforced, every visitor shared one workspace user.
 * When the product owner signs in with this exact email, that shared data is
 * claimed into his account (once, idempotently) so his dashboard keeps the
 * audits that were run before login existed. No other account can claim it.
 */
const OWNER_EMAIL = "rafaysiddiqui713@gmail.com";
const SHARED_WORKSPACE_EMAIL = "shared-workspace@localhost.invalid";

function sha256(value: string) {
  return crypto.createHash("sha256").update(value).digest("hex");
}

export async function createSession(params: {
  userId: string;
  userAgent?: string | null;
  ipAddress?: string | null;
}) {
  const token = crypto.randomBytes(32).toString("hex");
  const tokenHash = sha256(token);
  const expiresAt = new Date(Date.now() + 1000 * 60 * 60 * 24 * 14);

  await db.insert(authSessions).values({
    userId: params.userId,
    tokenHash,
    userAgent: params.userAgent ?? null,
    ipAddress: params.ipAddress ?? null,
    expiresAt,
  });

  const cookieStore = await cookies();
  cookieStore.set(SESSION_COOKIE, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    expires: expiresAt,
  });
}

export async function destroySession() {
  const cookieStore = await cookies();
  const token = cookieStore.get(SESSION_COOKIE)?.value;
  if (token) {
    await db.delete(authSessions).where(eq(authSessions.tokenHash, sha256(token)));
  }
  cookieStore.delete(SESSION_COOKIE);
}

export async function getSessionUser() {
  const cookieStore = await cookies();
  const token = cookieStore.get(SESSION_COOKIE)?.value;
  if (!token) return null;

  const [user] = await db
    .select({ userId: users.id, email: users.email, fullName: users.fullName })
    .from(authSessions)
    .innerJoin(users, eq(users.id, authSessions.userId))
    .where(and(eq(authSessions.tokenHash, sha256(token)), gt(authSessions.expiresAt, new Date())))
    .limit(1);

  return user ?? null;
}

/**
 * Move the legacy shared-workspace data to the owner account.
 * Safe to call on every owner sign-in: after the first successful claim the
 * shared user no longer exists and this becomes a no-op. Failures are logged
 * and swallowed so sign-in never breaks; the next sign-in retries.
 */
export async function claimSharedWorkspace(params: { userId: string; email: string }) {
  if (params.email.toLowerCase() !== OWNER_EMAIL) return;

  try {
    await db.transaction(async (tx) => {
      const [shared] = await tx
        .select({ id: users.id })
        .from(users)
        .where(eq(users.email, SHARED_WORKSPACE_EMAIL))
        .limit(1);
      if (!shared || shared.id === params.userId) return;

      const ownerWebsites = await tx
        .select({ id: websites.id, domain: websites.domain })
        .from(websites)
        .where(eq(websites.userId, params.userId));
      const ownerWebsiteByDomain = new Map(ownerWebsites.map((site) => [site.domain, site.id]));

      const sharedWebsites = await tx
        .select({ id: websites.id, domain: websites.domain })
        .from(websites)
        .where(eq(websites.userId, shared.id));

      for (const site of sharedWebsites) {
        const existingId = ownerWebsiteByDomain.get(site.domain);
        if (existingId) {
          // Owner already tracks this domain: keep his website row, move the
          // shared audits onto it, then drop the duplicate shared website.
          await tx
            .update(audits)
            .set({ websiteId: existingId, userId: params.userId })
            .where(eq(audits.websiteId, site.id));
          await tx.delete(websites).where(eq(websites.id, site.id));
        } else {
          await tx.update(websites).set({ userId: params.userId }).where(eq(websites.id, site.id));
        }
      }

      await tx.update(audits).set({ userId: params.userId }).where(eq(audits.userId, shared.id));
      await tx
        .update(notifications)
        .set({ userId: params.userId })
        .where(eq(notifications.userId, shared.id));

      const [ownerSubscription] = await tx
        .select({ id: subscriptions.id })
        .from(subscriptions)
        .where(eq(subscriptions.userId, params.userId))
        .limit(1);
      if (ownerSubscription) {
        await tx.delete(subscriptions).where(eq(subscriptions.userId, shared.id));
      } else {
        await tx
          .update(subscriptions)
          .set({ userId: params.userId })
          .where(eq(subscriptions.userId, shared.id));
      }

      // Remaining rows tied to the shared user (sessions, reset tokens)
      // cascade-delete with the user row.
      await tx.delete(users).where(eq(users.id, shared.id));
    });
  } catch (error) {
    console.error("Shared workspace claim failed; will retry on next owner sign-in.", error);
  }
}
