"use client";

type Props = {
  onClick: () => void;
  loading: boolean;
  disabled?: boolean;
};

export default function AnalyzeButton({ onClick, loading, disabled }: Props) {
  return (
    <button
      onClick={onClick}
      disabled={loading || disabled}
      className="w-full rounded-lg bg-zinc-100 px-4 py-2.5 text-sm font-medium text-zinc-900 transition-colors hover:bg-white disabled:opacity-50 disabled:cursor-not-allowed"
    >
      {loading ? "Analyzing..." : "Analyze Contract"}
    </button>
  );
}
