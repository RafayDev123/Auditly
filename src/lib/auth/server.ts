import { redirect } from "next/navigation";
import { getSessionUser } from "@/lib/auth/session";

/** The one super-admin account. Only this email can open /admin. */
export const SUPER_ADMIN_EMAIL = "rafaysiddiqui713@gmail.com";

export function isSuperAdmin(email: string | null | undefined) {
  return !!email && email.toLowerCase() === SUPER_ADMIN_EMAIL;
}

export async function requireUser() {
  const user = await getSessionUser();
  if (!user) {
    redirect("/login");
  }
  return user;
}

/** Super-admin only: everyone else is sent back to their own dashboard. */
export async function requireSuperAdmin() {
  const user = await requireUser();
  if (!isSuperAdmin(user.email)) {
    redirect("/dashboard");
  }
  return user;
}
