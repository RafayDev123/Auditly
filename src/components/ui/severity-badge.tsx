import { Badge } from "@/components/ui/badge";
import type { Severity } from "@/lib/types";

export function SeverityBadge({ severity }: { severity: Severity }) {
  if (severity === "critical") return <Badge tone="danger" dot>Critical</Badge>;
  if (severity === "high") return <Badge tone="danger" dot>High</Badge>;
  if (severity === "medium") return <Badge tone="warning" dot>Medium</Badge>;
  if (severity === "low") return <Badge tone="info" dot>Low</Badge>;
  return <Badge tone="neutral" dot>Info</Badge>;
}
