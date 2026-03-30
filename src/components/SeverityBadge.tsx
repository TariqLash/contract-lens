"use client";

export type Severity = "critical" | "high" | "medium" | "low" | "info";

const styles: Record<Severity, string> = {
  critical: "bg-red-950 text-red-400 border border-red-800",
  high:     "bg-orange-950 text-orange-400 border border-orange-800",
  medium:   "bg-yellow-950 text-yellow-400 border border-yellow-800",
  low:      "bg-blue-950 text-blue-400 border border-blue-800",
  info:     "bg-zinc-800 text-zinc-400 border border-zinc-700",
};

export default function SeverityBadge({ severity }: { severity: Severity }) {
  return (
    <span
      className={`inline-flex items-center px-2 py-0.5 rounded text-xs font-medium capitalize ${styles[severity]}`}
    >
      {severity}
    </span>
  );
}
