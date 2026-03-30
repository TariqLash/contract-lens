"use client";

import { useState } from "react";
import { PanelLeft, Download, CheckCheck } from "lucide-react";
import Header from "@/components/Header";
import CodeEditor from "@/components/CodeEditor";
import AnalyzeButton from "@/components/AnalyzeButton";
import AnalysisReport, { type AnalysisResult } from "@/components/AnalysisReport";
import AnalysisSkeleton from "@/components/AnalysisSkeleton";
import Sidebar, { type SavedEntry } from "@/components/Sidebar";
import { AccentProvider } from "@/lib/accent";
import { demoEntries } from "@/lib/demoData";
import { Button } from "@/components/ui/button";

function extractContractName(code: string): string {
  const match = code.match(/contract\s+([A-Za-z_$][A-Za-z0-9_$]*)/);
  return match?.[1] ?? "Unnamed Contract";
}

export default function Home() {
  const [code, setCode] = useState("");
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<AnalysisResult | null>(null);
  const [error, setError] = useState<string | null>(null);

  const [savedEntries, setSavedEntries] = useState<SavedEntry[]>(demoEntries);
  const [activeId, setActiveId] = useState<string | null>(null);
  const [isSaved, setIsSaved] = useState(false);
  const [isDone, setIsDone] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(false);

  async function handleAnalyze() {
    setLoading(true);
    setError(null);
    setResult(null);
    setIsSaved(false);
    setIsDone(false);
    setActiveId(null);

    try {
      const res = await fetch("/api/analyze", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ code }),
      });

      const data = await res.json();

      if (!res.ok) {
        setError(data.error ?? "Analysis failed");
        return;
      }

      setResult(data);
      setIsDone(true);
    } catch {
      setError("Network error — please try again");
    } finally {
      setLoading(false);
    }
  }

  function handleSave() {
    if (!result) return;
    const entry: SavedEntry = {
      id: crypto.randomUUID(),
      name: extractContractName(code),
      code,
      result,
    };
    setSavedEntries((prev) => [entry, ...prev]);
    setActiveId(entry.id);
    setIsSaved(true);
  }

  function handleSelectEntry(entry: SavedEntry) {
    setCode(entry.code);
    setResult(entry.result);
    setError(null);
    setActiveId(entry.id);
    setIsSaved(true);
    setSidebarOpen(false);
  }

  function handleDeleteEntry(id: string) {
    setSavedEntries((prev) => prev.filter((e) => e.id !== id));
    if (activeId === id) {
      setActiveId(null);
      setIsSaved(false);
    }
  }

  function handleRenameEntry(id: string, name: string) {
    setSavedEntries((prev) => prev.map((e) => e.id === id ? { ...e, name } : e));
  }

  function handleNew() {
    setCode("");
    setResult(null);
    setError(null);
    setIsSaved(false);
    setIsDone(false);
    setActiveId(null);
    setSidebarOpen(false);
  }

  return (
    <AccentProvider>
      <div className="flex flex-col min-h-screen">
        <Header onMenuClick={() => setSidebarOpen(true)} />

        <div className="flex flex-1 overflow-hidden">
          <Sidebar
            entries={savedEntries}
            activeId={activeId}
            onSelect={handleSelectEntry}
            onDelete={handleDeleteEntry}
            onRename={handleRenameEntry}
            onNew={handleNew}
            open={sidebarOpen}
            onClose={() => setSidebarOpen(false)}
          />

          <div className="flex-1 flex flex-col min-w-0 overflow-y-auto">
            <main className="flex-1 max-w-3xl mx-auto w-full px-6 py-8 space-y-6">
              <CodeEditor code={code} setCode={(val) => { setCode(val); setIsSaved(false); setIsDone(false); setActiveId(null); }} onNew={handleNew} />

              <div className="flex gap-3">
                <AnalyzeButton
                  onClick={handleAnalyze}
                  loading={loading}
                  disabled={code.trim().length === 0}
                  compact={!!result}
                  done={isDone}
                />
                {result && (
                  <Button
                    onClick={handleSave}
                    disabled={isSaved}
                    variant="outline"
                    size="lg"
                    className="shrink-0 border-zinc-700 bg-zinc-900 text-zinc-300 hover:bg-zinc-800 hover:text-zinc-100 disabled:opacity-50"
                  >
                    {isSaved ? <CheckCheck size={18} /> : <Download size={18} />}
                  </Button>
                )}
              </div>

              {error && (
                <div className="rounded-lg border border-red-800 bg-red-950/50 px-4 py-3 text-sm text-red-400">
                  {error}
                </div>
              )}
              {loading && <AnalysisSkeleton />}
              {result && <AnalysisReport result={result} />}
            </main>

            <footer className="border-t border-zinc-800 mt-12 px-6 py-6">
              <div className="max-w-3xl mx-auto flex flex-col items-center gap-2">
                <p className="text-xs text-zinc-500 text-center leading-relaxed">
                  ContractLens is an educational tool and does not replace professional smart contract audits.
                  Always conduct thorough security reviews before deploying contracts to production.
                </p>
                <p className="text-xs text-zinc-600">
                  Powered by <span className="text-zinc-500">Anthropic Claude</span>
                </p>
              </div>
            </footer>
          </div>
        </div>
      </div>
    </AccentProvider>
  );
}
