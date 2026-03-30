"use client";

const CHAR_LIMIT = 15_000;

type Props = {
  code: string;
  setCode: (code: string) => void;
};

export default function CodeEditor({ code, setCode }: Props) {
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
        <span className={`text-xs tabular-nums ${atLimit ? "text-red-400" : "text-zinc-500"}`}>
          {count.toLocaleString()} / {CHAR_LIMIT.toLocaleString()}
        </span>
      </div>
      <textarea
        value={code}
        onChange={handleChange}
        spellCheck={false}
        placeholder="Paste your Solidity contract here..."
        className={`w-full h-80 rounded-lg border bg-zinc-900 px-4 py-3 font-mono text-sm text-zinc-100 placeholder:text-zinc-600 focus:outline-none focus:ring-2 resize-none transition-colors ${
          atLimit
            ? "border-red-700 focus:ring-red-700"
            : "border-zinc-700 focus:ring-zinc-500"
        }`}
      />
    </div>
  );
}
