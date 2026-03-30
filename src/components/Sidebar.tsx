"use client";

import { useState, useRef, useEffect } from "react";
import { X, Trash2, FileCode2, Pencil, SquarePen } from "lucide-react";
import type { AnalysisResult } from "./AnalysisReport";

export type SavedEntry = {
  id: string;
  name: string;
  code: string;
  result: AnalysisResult;
  isDemo?: boolean;
};

type Props = {
  entries: SavedEntry[];
  activeId: string | null;
  onSelect: (entry: SavedEntry) => void;
  onDelete: (id: string) => void;
  onRename: (id: string, name: string) => void;
  onNew: () => void;
  open: boolean;
  onClose: () => void;
};

const riskDot: Record<string, string> = {
  critical:      "bg-red-500",
  high:          "bg-orange-500",
  medium:        "bg-yellow-500",
  low:           "bg-blue-500",
  informational: "bg-zinc-500",
};

function EntryRow({ entry, active, onSelect, onDelete, onRename }: {
  entry: SavedEntry;
  active: boolean;
  onSelect: (entry: SavedEntry) => void;
  onDelete: (id: string) => void;
  onRename: (id: string, name: string) => void;
}) {
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState(entry.name);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (editing) inputRef.current?.select();
  }, [editing]);

  function commit() {
    const trimmed = draft.trim();
    if (trimmed && trimmed !== entry.name) onRename(entry.id, trimmed);
    else setDraft(entry.name);
    setEditing(false);
  }

  function handleKeyDown(e: React.KeyboardEvent) {
    if (e.key === "Enter") commit();
    if (e.key === "Escape") { setDraft(entry.name); setEditing(false); }
  }

  return (
    <div
      className={`group flex items-center gap-2 px-3 py-2.5 mx-2 rounded-lg transition-colors ${
        editing ? "bg-zinc-800" : "cursor-pointer"
      } ${
        active && !editing
          ? "bg-zinc-800 text-zinc-100"
          : "text-zinc-400 hover:bg-zinc-800/60 hover:text-zinc-200"
      }`}
      onClick={() => { if (!editing) onSelect(entry); }}
    >
      <span className={`size-2 rounded-full shrink-0 ${riskDot[entry.result.overallRisk] ?? "bg-zinc-500"}`} />

      {editing ? (
        <input
          ref={inputRef}
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          onBlur={commit}
          onKeyDown={handleKeyDown}
          onClick={(e) => e.stopPropagation()}
          className="flex-1 text-sm bg-transparent text-zinc-100 outline-none border-b border-zinc-600 focus:border-zinc-400 min-w-0"
        />
      ) : (
        <span className="flex-1 text-sm truncate">{entry.name}</span>
      )}

      {entry.isDemo ? (
        <span className="shrink-0 text-[10px] font-medium text-zinc-600 border border-zinc-700 rounded px-1 py-0.5 leading-none">
          DEMO
        </span>
      ) : (
        <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-all shrink-0">
          <button
            onClick={(e) => { e.stopPropagation(); setDraft(entry.name); setEditing(true); }}
            className="text-zinc-600 hover:text-zinc-300 transition-colors"
            aria-label="Rename"
          >
            <Pencil size={13} />
          </button>
          <button
            onClick={(e) => { e.stopPropagation(); onDelete(entry.id); }}
            className="text-zinc-600 hover:text-red-400 transition-colors"
            aria-label="Delete"
          >
            <Trash2 size={13} />
          </button>
        </div>
      )}
    </div>
  );
}

export default function Sidebar({ entries, activeId, onSelect, onDelete, onRename, onNew, open, onClose }: Props) {
  return (
    <>
      {open && (
        <div className="fixed inset-0 bg-black/60 z-20 lg:hidden" onClick={onClose} />
      )}

      <aside
        className={`
          fixed top-0 left-0 h-full w-64 bg-zinc-900 border-r border-zinc-800 z-30 flex flex-col
          transition-transform duration-200
          ${open ? "translate-x-0" : "-translate-x-full"}
          lg:static lg:translate-x-0 lg:z-auto lg:h-auto lg:min-h-0 lg:flex
        `}
      >
        <div className="flex items-center justify-between px-4 py-4 border-b border-zinc-800">
          <span className="text-xs font-medium text-zinc-400 uppercase tracking-wide">
            Saved Analyses
          </span>
          <div className="flex items-center gap-2">
            <button
              onClick={onNew}
              className="text-zinc-500 hover:text-zinc-200 transition-colors"
              aria-label="New analysis"
              title="New analysis"
            >
              <SquarePen size={15} />
            </button>
            <button onClick={onClose} className="text-zinc-500 hover:text-zinc-300 transition-colors lg:hidden">
              <X size={16} />
            </button>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto py-2">
          {entries.length === 0 ? (
            <div className="flex flex-col items-center justify-center gap-2 px-4 py-10 text-center">
              <FileCode2 size={24} className="text-zinc-700" />
              <p className="text-xs text-zinc-600">No saved analyses yet</p>
            </div>
          ) : (
            entries.map((entry) => (
              <EntryRow
                key={entry.id}
                entry={entry}
                active={activeId === entry.id}
                onSelect={onSelect}
                onDelete={onDelete}
                onRename={onRename}
              />
            ))
          )}
        </div>
      </aside>
    </>
  );
}
