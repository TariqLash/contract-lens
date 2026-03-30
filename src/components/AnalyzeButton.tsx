"use client";

import { Check } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useAccent } from "@/lib/accent";

type Props = {
  onClick: () => void;
  loading: boolean;
  disabled?: boolean;
  compact?: boolean;
  done?: boolean;
};

export default function AnalyzeButton({ onClick, loading, disabled, compact, done }: Props) {
  const { accent } = useAccent();

  return (
    <Button
      onClick={onClick}
      disabled={loading || disabled}
      size="lg"
      className={`${compact ? "flex-1" : "w-full"} text-white transition-colors ${
        done
          ? "bg-zinc-700 hover:bg-zinc-600"
          : `${accent.bg} ${accent.hover}`
      } disabled:bg-zinc-700 disabled:text-zinc-400`}
    >
      {loading ? "Analyzing..." : done ? (
        <span className="flex items-center gap-2">
          <Check size={16} /> Done
        </span>
      ) : "Analyze Contract"}
    </Button>
  );
}
