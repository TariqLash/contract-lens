"use client";

import { createContext, useContext, useState } from "react";

export type AccentKey = "emerald" | "blue" | "violet" | "rose" | "amber" | "cyan";

export type AccentConfig = {
  bg: string;
  hover: string;
  hex: string;
};

export const accents: Record<AccentKey, AccentConfig> = {
  emerald: { bg: "bg-emerald-600", hover: "hover:bg-emerald-500", hex: "#059669" },
  blue:    { bg: "bg-blue-600",    hover: "hover:bg-blue-500",    hex: "#2563eb" },
  violet:  { bg: "bg-violet-600",  hover: "hover:bg-violet-500",  hex: "#7c3aed" },
  rose:    { bg: "bg-rose-600",    hover: "hover:bg-rose-500",    hex: "#e11d48" },
  amber:   { bg: "bg-amber-600",   hover: "hover:bg-amber-500",   hex: "#d97706" },
  cyan:    { bg: "bg-cyan-600",    hover: "hover:bg-cyan-500",    hex: "#0891b2" },
};

type AccentContextType = {
  accentKey: AccentKey;
  accent: AccentConfig;
  setAccentKey: (key: AccentKey) => void;
};

const AccentContext = createContext<AccentContextType | null>(null);

export function AccentProvider({ children }: { children: React.ReactNode }) {
  const [accentKey, setAccentKey] = useState<AccentKey>("emerald");

  return (
    <AccentContext.Provider value={{ accentKey, accent: accents[accentKey], setAccentKey }}>
      {children}
    </AccentContext.Provider>
  );
}

export function useAccent() {
  const ctx = useContext(AccentContext);
  if (!ctx) throw new Error("useAccent must be used within AccentProvider");
  return ctx;
}
