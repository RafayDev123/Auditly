import { Badge } from "@/components/ui/badge";

export function StatusBadge({ status }: { status: "queued" | "running" | "completed" | "failed" | "partial" }) {
  if (status === "completed") return <Badge tone="success" dot>Completed</Badge>;
  if (status === "running") return <Badge tone="info" dot>Running</Badge>;
  if (status === "failed") return <Badge tone="danger" dot>Failed</Badge>;
  if (status === "partial") return <Badge tone="warning" dot>Partial</Badge>;
  return <Badge tone="neutral" dot>Queued</Badge>;
}
