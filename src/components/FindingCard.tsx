"use client";

import SeverityBadge, { type Severity } from "./SeverityBadge";

export type Finding = {
  title: string;
  severity: Severity;
  category: string;
  description: string;
  location: string;
  recommendation: string;
};

export default function FindingCard({ finding }: { finding: Finding }) {
  return (
    <div className="rounded-lg border border-zinc-800 bg-zinc-900 p-5 space-y-4">
      {/* Header */}
      <div className="flex items-start justify-between gap-4">
        <div className="space-y-1.5">
          <h3 className="text-sm font-semibold text-zinc-100">{finding.title}</h3>
          <span className="inline-block text-xs text-zinc-400 bg-zinc-800 border border-zinc-700 rounded px-2 py-0.5">
            {finding.category}
          </span>
        </div>
        <SeverityBadge severity={finding.severity} />
      </div>

      {/* Description */}
      <p className="text-sm text-zinc-400 leading-relaxed">{finding.description}</p>

      {/* Location */}
      <div className="space-y-1">
        <p className="text-xs font-medium text-zinc-500 uppercase tracking-wide">Location</p>
        <code className="block text-xs text-zinc-300 font-mono bg-zinc-950 border border-zinc-800 rounded px-3 py-2">
          {finding.location}
        </code>
      </div>

      {/* Recommendation */}
      <div className="space-y-1 pt-1 border-t border-zinc-800">
        <p className="text-xs font-medium text-zinc-500 uppercase tracking-wide">Recommendation</p>
        <p className="text-sm text-zinc-300 leading-relaxed">{finding.recommendation}</p>
      </div>
    </div>
  );
}
