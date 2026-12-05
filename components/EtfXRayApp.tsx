"use client";

import { useMemo, useState } from "react";
import { Layers, Sparkles } from "lucide-react";
import { PRESET_PORTFOLIOS, PresetPortfolio } from "@/data/etfData";
import { computeXRay, InputMode, PortfolioItem } from "@/lib/xrayEngine";
import { Navbar } from "@/components/Navbar";
import {
  FREE_HOLDINGS_LIMIT,
  PortfolioBuilder,
} from "@/components/PortfolioBuilder";
import { KpiCards } from "@/components/KpiCards";
import { RiskAlertBanner } from "@/components/RiskAlertBanner";
import { ChartsSection } from "@/components/ChartsSection";
import { HoldingsTable } from "@/components/HoldingsTable";
import {
  ProModalReason,
  ProUpgradeModal,
} from "@/components/ProUpgradeModal";
import { FooterCta } from "@/components/FooterCta";

function buildItemsFromPreset(
  preset: PresetPortfolio,
  mode: InputMode
): PortfolioItem[] {
  const multiplier = mode === "dollar" ? 1000 : 1; // e.g. 50% -> $50,000 for $100k sample
  return preset.holdings.map((h, idx) => ({
    id: `${preset.id}-${h.ticker}-${idx}`,
    ticker: h.ticker,
    value: h.value * multiplier,
  }));
}

export function EtfXRayApp() {
  const defaultPreset = PRESET_PORTFOLIOS[0];
  const [mode, setMode] = useState<InputMode>("percent");
  const [activePresetId, setActivePresetId] = useState<string | null>(
    defaultPreset.id
  );
  const [items, setItems] = useState<PortfolioItem[]>(() =>
    buildItemsFromPreset(defaultPreset, "percent")
  );
  const [proModalOpen, setProModalOpen] = useState(false);
  const [proModalReason, setProModalReason] =
    useState<ProModalReason>("upgrade");

  const result = useMemo(() => computeXRay(items, mode), [items, mode]);

  function openProModal(reason: ProModalReason) {
    setProModalReason(reason);
    setProModalOpen(true);
  }

  function handleSelectPreset(preset: PresetPortfolio) {
    setActivePresetId(preset.id);
    setItems(buildItemsFromPreset(preset, mode));
  }

  function handleModeChange(nextMode: InputMode) {
    if (nextMode === mode) return;
    const total = items.reduce((sum, i) => sum + Math.max(0, i.value), 0);

    if (nextMode === "dollar") {
      // Convert percentages to a clean $100,000 portfolio scale
      const baseTotal = 100000;
      setItems((prev) =>
        prev.map((item) => ({
          ...item,
          value:
            total > 0
              ? Math.round((item.value / total) * baseTotal)
              : Math.round(baseTotal / Math.max(1, prev.length)),
        }))
      );
    } else {
      // Convert dollars back to percentages summing to 100%
      setItems((prev) =>
        prev.map((item) => ({
          ...item,
          value:
            total > 0
              ? Number(((item.value / total) * 100).toFixed(1))
              : Number((100 / Math.max(1, prev.length)).toFixed(1)),
        }))
      );
    }
    setMode(nextMode);
  }

  function handleAddHolding(ticker: string, value: number) {
    setActivePresetId(null);
    setItems((prev) => {
      const existing = prev.find((i) => i.ticker === ticker);
      if (existing) {
        return prev.map((i) =>
          i.ticker === ticker ? { ...i, value: i.value + value } : i
        );
      }
      if (prev.length >= FREE_HOLDINGS_LIMIT) {
        return prev;
      }
      return [
        ...prev,
        {
          id: `${ticker}-${Date.now()}`,
          ticker,
          value,
        },
      ];
    });
  }

  function handleUpdateHoldingValue(id: string, value: number) {
    setActivePresetId(null);
    setItems((prev) =>
      prev.map((item) => (item.id === id ? { ...item, value } : item))
    );
  }

  function handleRemoveHolding(id: string) {
    setActivePresetId(null);
    setItems((prev) => prev.filter((item) => item.id !== id));
  }

  function handleNormalizeWeights() {
    if (mode !== "percent") return;
    const total = items.reduce((sum, i) => sum + Math.max(0, i.value), 0);
    if (total <= 0) return;
    setItems((prev) =>
      prev.map((item) => ({
        ...item,
        value: Number(((item.value / total) * 100).toFixed(1)),
      }))
    );
  }

  function handleClearAll() {
    setActivePresetId(null);
    setItems([]);
  }

  return (
    <div className="flex min-h-screen flex-col bg-white text-slate-900">
      <Navbar onOpenProModal={(reason) => openProModal(reason)} />

      <main className="mx-auto w-full max-w-7xl flex-1 px-4 pt-10 sm:px-6 lg:px-8">
        {/* Hero Section */}
        <section className="mx-auto max-w-3xl text-center">
          <div className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-slate-50 px-3 py-1 text-xs font-medium text-slate-600">
            <Sparkles className="h-3.5 w-3.5 text-emerald-600" />
            <span>Free Instant ETF Overlap &amp; Look-Through Analyzer</span>
          </div>

          <h1 className="mt-4 text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl lg:text-[42px] lg:leading-[1.12]">
            See What You Really Own Across All Your ETFs
          </h1>

          <p className="mt-3 text-sm leading-relaxed text-slate-600 sm:text-base">
            Holding VOO, QQQ, VGT, and NVDA together feels diversified — until
            you look under the hood. Enter your ETFs and US stocks to reveal
            true single-stock exposure, hidden overlap, and sector risk in
            seconds.
          </p>

          {/* One-Click Preset Buttons */}
          <div className="mt-6">
            <p className="mb-2.5 text-xs font-medium tracking-wide text-slate-400 uppercase">
              Try a 1-Click Sample Portfolio
            </p>
            <div className="flex flex-wrap items-center justify-center gap-2.5">
              {PRESET_PORTFOLIOS.map((preset) => {
                const isActive = activePresetId === preset.id;
                return (
                  <button
                    key={preset.id}
                    type="button"
                    onClick={() => handleSelectPreset(preset)}
                    className={`group flex flex-col items-start rounded-xl border px-3.5 py-2 text-left transition ${
                      isActive
                        ? "border-emerald-600 bg-emerald-50/70 shadow-2xs ring-1 ring-emerald-600/20"
                        : "border-slate-200 bg-white hover:border-slate-300 hover:bg-slate-50"
                    }`}
                  >
                    <span
                      className={`text-xs font-semibold ${
                        isActive ? "text-emerald-800" : "text-slate-900"
                      }`}
                    >
                      {preset.name}
                    </span>
                    <span className="mt-0.5 font-mono text-[11px] text-slate-500">
                      {preset.tagline}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        </section>

        {/* Portfolio Builder */}
        <div className="mt-9">
          <PortfolioBuilder
            items={items}
            mode={mode}
            rawTotal={result.rawTotal}
            wasNormalized={result.wasNormalized}
            onModeChange={handleModeChange}
            onAddHolding={handleAddHolding}
            onUpdateHoldingValue={handleUpdateHoldingValue}
            onRemoveHolding={handleRemoveHolding}
            onNormalizeWeights={handleNormalizeWeights}
            onClearAll={handleClearAll}
            onLimitReached={() => openProModal("holdings_limit")}
          />
        </div>

        {/* X-Ray Dashboard */}
        <div className="mt-8 space-y-6">
          {result.validItemsCount > 0 ? (
            <>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span className="h-2 w-2 rounded-full bg-emerald-600" />
                  <h2 className="text-sm font-semibold tracking-wide text-slate-900 uppercase">
                    Portfolio X-Ray Dashboard
                  </h2>
                </div>
                <span className="text-xs text-slate-500">
                  Analyzing {result.validItemsCount}{" "}
                  {result.validItemsCount === 1 ? "position" : "positions"}
                </span>
              </div>

              <KpiCards result={result} />

              <RiskAlertBanner
                alerts={result.riskAlerts}
                hasHoldings={result.validItemsCount > 0}
              />

              <ChartsSection result={result} />

              <HoldingsTable
                result={result}
                onExportClick={() => openProModal("export")}
              />
            </>
          ) : (
            <div className="rounded-2xl border border-dashed border-slate-200 bg-slate-50/50 px-6 py-14 text-center">
              <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-white text-slate-400 shadow-2xs ring-1 ring-slate-200">
                <Layers className="h-6 w-6" />
              </div>
              <h3 className="mt-4 text-base font-semibold text-slate-900">
                Add at least one ETF or stock to run your X-Ray
              </h3>
              <p className="mx-auto mt-1 max-w-md text-sm text-slate-500">
                Search for popular ETFs like VOO, QQQ, SCHD, or SMH above — or
                click any sample preset to see the look-through dashboard in
                action.
              </p>
            </div>
          )}
        </div>
      </main>

      <FooterCta />

      <ProUpgradeModal
        isOpen={proModalOpen}
        reason={proModalReason}
        onClose={() => setProModalOpen(false)}
      />
    </div>
  );
}
