"use client";

export type OverallRisk = "critical" | "high" | "medium" | "low" | "informational";

export type Stats = {
  critical: number;
  high: number;
  medium: number;
  low: number;
  informational: number;
};

type Props = {
  overallRisk: OverallRisk;
  stats: Stats;
  summary: string;
};

const riskColor: Record<OverallRisk, string> = {
  critical:      "text-red-400 border-red-800 bg-red-950/40",
  high:          "text-orange-400 border-orange-800 bg-orange-950/40",
  medium:        "text-yellow-400 border-yellow-800 bg-yellow-950/40",
  low:           "text-blue-400 border-blue-800 bg-blue-950/40",
  informational: "text-zinc-400 border-zinc-700 bg-zinc-800/40",
};

const statConfig: { key: keyof Stats; label: string; color: string }[] = [
  { key: "critical", label: "Critical", color: "text-red-400" },
  { key: "high",     label: "High",     color: "text-orange-400" },
  { key: "medium",   label: "Medium",   color: "text-yellow-400" },
  { key: "low",      label: "Low",      color: "text-blue-400" },
  { key: "informational", label: "Info", color: "text-zinc-400" },
];

export default function RiskSummary({ overallRisk, stats, summary }: Props) {
  return (
    <div className={`rounded-lg border p-5 space-y-4 ${riskColor[overallRisk]}`}>
      {/* Overall risk */}
      <div>
        <p className="text-xs font-medium uppercase tracking-widest opacity-60 mb-1">
          Overall Risk
        </p>
        <p className="text-3xl font-bold capitalize">{overallRisk}</p>
      </div>

      {/* Stat counts */}
      <div className="flex items-center gap-5 py-3 border-y border-current/20">
        {statConfig.map(({ key, label, color }) => (
          <div key={key} className="text-center">
            <p className={`text-lg font-semibold tabular-nums ${color}`}>
              {stats[key]}
            </p>
            <p className="text-xs text-zinc-500 mt-0.5">{label}</p>
          </div>
        ))}
      </div>

      {/* Summary */}
      <p className="text-sm text-zinc-300 leading-relaxed">{summary}</p>
    </div>
  );
}
