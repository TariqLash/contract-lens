"use client";

function Shimmer({ className }: { className: string }) {
  return (
    <div className={`animate-pulse rounded bg-zinc-800 ${className}`} />
  );
}

export default function AnalysisSkeleton() {
  return (
    <div className="space-y-4">
      {/* RiskSummary skeleton */}
      <div className="rounded-lg border border-zinc-800 bg-zinc-900 p-5 space-y-4">
        <div className="space-y-2">
          <Shimmer className="h-3 w-24" />
          <Shimmer className="h-8 w-32" />
        </div>
        <div className="flex gap-5 py-3 border-y border-zinc-800">
          {Array.from({ length: 5 }).map((_, i) => (
            <div key={i} className="space-y-1.5 text-center">
              <Shimmer className="h-5 w-6 mx-auto" />
              <Shimmer className="h-3 w-10" />
            </div>
          ))}
        </div>
        <Shimmer className="h-4 w-full" />
        <Shimmer className="h-4 w-3/4" />
      </div>

      {/* FindingCard skeletons */}
      {Array.from({ length: 3 }).map((_, i) => (
        <div key={i} className="rounded-lg border border-zinc-800 bg-zinc-900 p-5 space-y-4">
          <div className="flex items-start justify-between gap-4">
            <div className="space-y-2 flex-1">
              <Shimmer className="h-4 w-2/3" />
              <Shimmer className="h-5 w-24" />
            </div>
            <Shimmer className="h-5 w-16 shrink-0" />
          </div>
          <div className="space-y-2">
            <Shimmer className="h-3 w-full" />
            <Shimmer className="h-3 w-5/6" />
            <Shimmer className="h-3 w-4/6" />
          </div>
          <Shimmer className="h-8 w-full" />
          <div className="space-y-2 pt-1 border-t border-zinc-800">
            <Shimmer className="h-3 w-28" />
            <Shimmer className="h-3 w-full" />
            <Shimmer className="h-3 w-3/4" />
          </div>
        </div>
      ))}
    </div>
  );
}
