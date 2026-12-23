import type { InputHTMLAttributes } from "react";
import { cn } from "@/lib/utils";

export function Input({ className, ...props }: InputHTMLAttributes<HTMLInputElement>) {
  return (
    <input
      className={cn(
        "h-11 w-full min-w-0 rounded-[var(--radius-sm)] border border-[var(--border)] bg-[var(--surface)] px-3.5 text-base text-[var(--foreground)] transition placeholder:text-[var(--muted-foreground)]/70 hover:border-[var(--muted-foreground)]/50 focus-visible:border-[var(--primary)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--primary)]/35 sm:text-sm",
        className,
      )}
      {...props}
    />
  );
}
