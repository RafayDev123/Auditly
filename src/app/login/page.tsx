import { AuthShell } from "@/components/auth/auth-shell";
import { LoginForm } from "@/components/auth/login-form";

export default function LoginPage() {
  return (
    <AuthShell title="Welcome back" description="Sign in to run audits and open your reports.">
      <LoginForm />
    </AuthShell>
  );
}
