"use client";

import { useState } from "react";
import Image from "next/image";
import { PanelLeft } from "lucide-react";
import { useAccent, accents, type AccentKey } from "@/lib/accent";

type Props = { onMenuClick: () => void };

export default function Header({ onMenuClick }: Props) {
  const { accent, accentKey, setAccentKey } = useAccent();
  const [open, setOpen] = useState(false);

  return (
    <header className="border-b border-zinc-600 px-6 py-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <button
            onClick={onMenuClick}
            className="text-zinc-500 hover:text-zinc-300 transition-colors lg:hidden"
            aria-label="Open sidebar"
          >
            <PanelLeft size={20} />
          </button>
          <div className={`rounded-lg ${accent.bg} p-1.5`}>
            <Image
              src="/eye.png"
              alt="ContractLens logo"
              width={36}
              height={36}
              priority
            />
          </div>
          <div>
            <h1 className="text-xl font-semibold tracking-tight text-zinc-100">
              ContractLens
            </h1>
            <p className="text-xs text-zinc-500 mt-0.5">
              AI-powered smart contract security analyzer
            </p>
          </div>
        </div>

        {/* Accent picker */}
        <div className="relative">
          <button
            onClick={() => setOpen((o) => !o)}
            style={{ backgroundColor: accent.hex }}
            className="size-7 rounded-full ring-2 ring-offset-2 ring-offset-zinc-950 ring-transparent hover:ring-white/30 transition-all"
            aria-label="Change accent color"
          />
          {open && (
            <div className="absolute right-0 mt-2 flex gap-2 rounded-lg border border-zinc-700 bg-zinc-900 p-2 shadow-xl z-10">
              {(Object.entries(accents) as [AccentKey, typeof accents[AccentKey]][]).map(([key, config]) => (
                <button
                  key={key}
                  onClick={() => { setAccentKey(key); setOpen(false); }}
                  style={{ backgroundColor: config.hex }}
                  className={`size-6 rounded-full transition-all hover:scale-110 ${
                    accentKey === key ? "ring-2 ring-offset-2 ring-offset-zinc-900 ring-white" : ""
                  }`}
                  aria-label={key}
                />
              ))}
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
