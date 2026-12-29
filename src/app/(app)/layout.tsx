import type { ReactNode } from "react";
import { isSuperAdmin, requireUser } from "@/lib/auth/server";
import { Sidebar } from "@/components/layout/sidebar";
import { AppHeader } from "@/components/layout/app-header";

export const dynamic = "force-dynamic";

export default async function AppLayout({ children }: { children: ReactNode }) {
  const user = await requireUser();

  return (
    <div className="app-glow flex min-h-dvh">
      <Sidebar showAdmin={isSuperAdmin(user.email)} />
      <div className="min-w-0 flex-1">
        <AppHeader userName={user.fullName} userEmail={user.email} />
        <main className="mx-auto w-full max-w-7xl px-4 py-6 pb-16 sm:px-6 sm:py-8">{children}</main>
      </div>
    </div>
  );
}
