import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

type Tone = "neutral" | "success" | "warning" | "danger" | "info" | "primary";

const tones: Record<Tone, string> = {
  neutral: "bg-[var(--muted)] text-[var(--muted-foreground)]",
  success: "bg-[color-mix(in_srgb,var(--success-foreground)_13%,transparent)] text-[var(--success-foreground)]",
  warning: "bg-[color-mix(in_srgb,var(--warning-foreground)_14%,transparent)] text-[var(--warning-foreground)]",
  danger: "bg-[color-mix(in_srgb,var(--danger-foreground)_13%,transparent)] text-[var(--danger-foreground)]",
  info: "bg-[color-mix(in_srgb,var(--info-foreground)_13%,transparent)] text-[var(--info-foreground)]",
  primary: "bg-[var(--primary-soft)] text-[var(--primary)] dark:text-[#a5b4fc]",
};

export function Badge({
  children,
  tone = "neutral",
  className,
  dot = false,
}: {
  children: ReactNode;
  tone?: Tone;
  className?: string;
  dot?: boolean;
}) {
  return (
    <span
      className={cn(
        "inline-flex shrink-0 items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold leading-none",
        tones[tone],
        className,
      )}
    >
      {dot ? <span className="h-1.5 w-1.5 rounded-full bg-current" aria-hidden /> : null}
      {children}
    </span>
  );
}
