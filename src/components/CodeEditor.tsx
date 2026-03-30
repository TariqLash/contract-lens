"use client";

import { Textarea } from "@/components/ui/textarea";

const CHAR_LIMIT = 15_000;

type Props = {
  code: string;
  setCode: (code: string) => void;
  onNew?: () => void;
};

export default function CodeEditor({ code, setCode, onNew }: Props) {
  const count = code.length;
  const atLimit = count >= CHAR_LIMIT;

  function handleChange(e: React.ChangeEvent<HTMLTextAreaElement>) {
    if (e.target.value.length <= CHAR_LIMIT) {
      setCode(e.target.value);
    }
  }

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between">
        <label className="text-sm font-medium text-zinc-400 uppercase tracking-wide">
          Contract Code
        </label>
        <div className="flex items-center gap-3">
          <span className={`text-xs tabular-nums ${atLimit ? "text-red-400" : "text-zinc-500"}`}>
            {count.toLocaleString()} / {CHAR_LIMIT.toLocaleString()}
          </span>
          {onNew && code.length > 0 && (
            <button
              onClick={onNew}
              className="size-5 flex items-center justify-center rounded bg-zinc-800 text-zinc-400 hover:bg-zinc-700 hover:text-zinc-200 transition-colors text-sm leading-none"
              aria-label="New analysis"
              title="New analysis"
            >
              +
            </button>
          )}
        </div>
      </div>
      <Textarea
        value={code}
        onChange={handleChange}
        spellCheck={false}
        placeholder="Paste your Solidity contract here..."
        aria-invalid={atLimit}
        className={`h-80 resize-none font-mono text-sm text-zinc-100 placeholder:text-zinc-600 bg-zinc-900 ${
          atLimit ? "" : "focus-visible:border-zinc-500"
        }`}
      />
    </div>
  );
}
