import Link from "next/link";
import { AuthShell } from "@/components/auth/auth-shell";
import { ResetPasswordForm } from "@/components/auth/reset-password-form";

export default async function ResetPasswordPage({
  searchParams,
}: {
  searchParams: Promise<{ token?: string }>;
}) {
  const { token } = await searchParams;

  return (
    <AuthShell title="Set a new password" description="Choose a new password for your Auditly account.">
      {token ? (
        <ResetPasswordForm token={token} />
      ) : (
        <div className="space-y-4 text-sm text-[var(--muted-foreground)]">
          <p>This reset link is missing its token, so it cannot be used.</p>
          <Link href="/forgot-password" className="font-semibold text-[var(--primary)] hover:underline">
            Request a new reset link
          </Link>
        </div>
      )}
    </AuthShell>
  );
}
