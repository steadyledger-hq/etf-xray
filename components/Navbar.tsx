"use client";

import { Download, Layers, Sparkles } from "lucide-react";

interface NavbarProps {
  onOpenProModal: (reason: "export" | "upgrade") => void;
}

export function Navbar({ onOpenProModal }: NavbarProps) {
  return (
    <header className="sticky top-0 z-30 border-b border-slate-200/80 bg-white/90 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        <div className="flex items-center gap-3">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-600 text-white shadow-xs">
            <Layers className="h-5 w-5" />
          </div>
          <div className="flex flex-col">
            <div className="flex items-center gap-2">
              <span className="text-base font-semibold tracking-tight text-slate-900">
                ETF X-Ray
              </span>
              <span className="rounded-full border border-emerald-200 bg-emerald-50 px-2 py-0.5 text-[11px] font-medium text-emerald-700">
                Beta
              </span>
            </div>
            <span className="text-[11px] font-medium text-slate-500">
              by SteadyLedger
            </span>
          </div>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={() => onOpenProModal("export")}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-700 shadow-2xs transition hover:border-slate-300 hover:bg-slate-50 sm:text-sm"
          >
            <Download className="h-4 w-4 text-slate-500" />
            <span className="hidden sm:inline">Export PDF/CSV</span>
            <span className="sm:hidden">Export</span>
          </button>

          <button
            type="button"
            onClick={() => onOpenProModal("upgrade")}
            className="inline-flex items-center gap-1.5 rounded-lg bg-slate-900 px-3.5 py-2 text-xs font-medium text-white shadow-2xs transition hover:bg-slate-800 sm:text-sm"
          >
            <Sparkles className="h-3.5 w-3.5 text-emerald-400" />
            <span>Upgrade to Pro</span>
          </button>
        </div>
      </div>
    </header>
  );
}
