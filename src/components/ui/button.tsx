import type { ButtonHTMLAttributes } from "react";
import { cn } from "@/lib/utils";

type Variant = "primary" | "secondary" | "ghost" | "danger";
type Size = "sm" | "md" | "lg";

type Props = ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: Variant;
  size?: Size;
};

const variantMap: Record<Variant, string> = {
  primary:
    "bg-gradient-to-r from-[var(--primary)] to-[#7c3aed] text-white shadow-[0_6px_20px_rgba(79,70,229,0.35)] hover:brightness-110 active:brightness-95",
  secondary:
    "bg-[var(--surface-elevated)] text-[var(--foreground)] border border-[var(--border)] hover:bg-[var(--surface-hover)]",
  ghost: "bg-transparent text-[var(--foreground)] hover:bg-[var(--surface-hover)]",
  danger: "bg-[var(--danger)] text-white hover:brightness-110",
};

const sizeMap: Record<Size, string> = {
  sm: "min-h-9 px-3 text-[13px]",
  md: "min-h-11 px-4 text-sm",
  lg: "min-h-12 px-6 text-[15px]",
};

export function Button({ className, variant = "primary", size = "md", type = "button", ...props }: Props) {
  return (
    <button
      type={type}
      className={cn(
        "inline-flex touch-manipulation select-none items-center justify-center gap-2 whitespace-nowrap rounded-[var(--radius-sm)] font-semibold transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--primary)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--background)] disabled:pointer-events-none disabled:opacity-60",
        sizeMap[size],
        variantMap[variant],
        className,
      )}
      {...props}
    />
  );
}
