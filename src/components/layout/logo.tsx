import Link from "next/link";
import { Gauge } from "lucide-react";
import { cn } from "@/lib/utils";

export function Logo({ href = "/", className }: { href?: string; className?: string }) {
  return (
    <Link
      href={href}
      className={cn("inline-flex min-h-11 items-center gap-2.5 rounded-[var(--radius-sm)]", className)}
      aria-label="Auditly home"
    >
      <span className="grid h-9 w-9 shrink-0 place-items-center rounded-[10px] bg-gradient-to-br from-[var(--primary)] to-[#9333ea] text-white shadow-[0_6px_18px_rgba(79,70,229,0.4)]">
        <Gauge className="h-5 w-5" aria-hidden />
      </span>
      <span className="text-[17px] font-bold tracking-tight">
        Auditly
        <span className="text-gradient"> Leads</span>
      </span>
    </Link>
  );
}
