import { AuthShell } from "@/components/auth/auth-shell";
import { RegisterForm } from "@/components/auth/register-form";

export default function RegisterPage() {
  return (
    <AuthShell
      title="Create your account"
      description="Free early access. Run your first audit in under a minute — no card required."
    >
      <RegisterForm />
    </AuthShell>
  );
}
