"use client";

import { Badge } from "@/components/ui/badge";

export type Severity = "critical" | "high" | "medium" | "low" | "info" | "informational";

const styles: Record<Severity, string> = {
  critical:      "bg-red-950 text-red-400 border-red-800 hover:bg-red-950",
  high:          "bg-orange-950 text-orange-400 border-orange-800 hover:bg-orange-950",
  medium:        "bg-yellow-950 text-yellow-400 border-yellow-800 hover:bg-yellow-950",
  low:           "bg-blue-950 text-blue-400 border-blue-800 hover:bg-blue-950",
  info:          "bg-zinc-800 text-zinc-400 border-zinc-700 hover:bg-zinc-800",
  informational: "bg-zinc-800 text-zinc-400 border-zinc-700 hover:bg-zinc-800",
};

export default function SeverityBadge({ severity }: { severity: Severity }) {
  return (
    <Badge variant="outline" className={`capitalize ${styles[severity]}`}>
      {severity}
    </Badge>
  );
}
