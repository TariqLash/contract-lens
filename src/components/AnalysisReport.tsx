"use client";

import { useState } from "react";
import FindingCard, { type Finding } from "./FindingCard";
import RiskSummary, { type OverallRisk, type Stats } from "./RiskSummary";

export type AnalysisResult = {
  summary: string;
  overallRisk: OverallRisk;
  stats: Stats;
  findings: Finding[];
};

function formatReport(result: AnalysisResult): string {
  const lines: string[] = [];

  lines.push("CONTRACT SECURITY ANALYSIS");
  lines.push("=".repeat(50));
  lines.push("");
  lines.push(`Overall Risk: ${result.overallRisk.toUpperCase()}`);
  lines.push("");
  lines.push("Summary");
  lines.push("-".repeat(50));
  lines.push(result.summary);
  lines.push("");
  lines.push("Stats");
  lines.push("-".repeat(50));
  lines.push(`Critical: ${result.stats.critical}  High: ${result.stats.high}  Medium: ${result.stats.medium}  Low: ${result.stats.low}  Info: ${result.stats.info}`);

  if (result.findings.length > 0) {
    lines.push("");
    lines.push(`Findings (${result.findings.length})`);
    lines.push("=".repeat(50));

    result.findings.forEach((f, i) => {
      lines.push("");
      lines.push(`[${i + 1}] ${f.title}`);
      lines.push(`Severity: ${f.severity.toUpperCase()}  |  Category: ${f.category}`);
      lines.push(`Location: ${f.location}`);
      lines.push("");
      lines.push(f.description);
      lines.push("");
      lines.push("Recommendation:");
      lines.push(f.recommendation);
      lines.push("-".repeat(50));
    });
  }

  return lines.join("\n");
}

export default function AnalysisReport({ result }: { result: AnalysisResult }) {
  const [copied, setCopied] = useState(false);

  async function handleCopy() {
    await navigator.clipboard.writeText(formatReport(result));
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  return (
    <div className="space-y-4">
      <RiskSummary
        overallRisk={result.overallRisk}
        stats={result.stats}
        summary={result.summary}
      />

      {result.findings.length > 0 && (
        <div className="space-y-3">
          <h2 className="text-sm font-medium text-zinc-500 uppercase tracking-wide">
            Findings
          </h2>
          {result.findings.map((finding, i) => (
            <FindingCard key={i} finding={finding} />
          ))}
        </div>
      )}

      <div className="flex justify-end pt-2">
        <button
          onClick={handleCopy}
          className="relative flex items-center gap-2 rounded-lg border border-zinc-700 bg-zinc-900 px-4 py-2 text-sm text-zinc-300 transition-colors hover:border-zinc-500 hover:text-zinc-100"
        >
          <span className={`transition-opacity duration-300 ${copied ? "opacity-0" : "opacity-100"}`}>
            Copy Report
          </span>
          <span className={`absolute inset-0 flex items-center justify-center text-green-400 transition-opacity duration-300 ${copied ? "opacity-100" : "opacity-0"}`}>
            Copied!
          </span>
        </button>
      </div>
    </div>
  );
}
