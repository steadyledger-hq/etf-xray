"use client";

import { useMemo, useRef, useState, useEffect } from "react";
import {
  AlertCircle,
  DollarSign,
  Lock,
  Percent,
  Plus,
  Search,
  Sparkles,
  Trash2,
} from "lucide-react";
import { ALL_SUGGESTIONS, ETF_DATA, SearchSuggestion } from "@/data/etfData";
import {
  getInstrumentMeta,
  InputMode,
  normalizeTicker,
  PortfolioItem,
} from "@/lib/xrayEngine";

export const FREE_HOLDINGS_LIMIT = 5;

interface PortfolioBuilderProps {
  items: PortfolioItem[];
  mode: InputMode;
  rawTotal: number;
  wasNormalized: boolean;
  onModeChange: (mode: InputMode) => void;
  onAddHolding: (ticker: string, value: number) => void;
  onUpdateHoldingValue: (id: string, value: number) => void;
  onRemoveHolding: (id: string) => void;
  onNormalizeWeights: () => void;
  onClearAll: () => void;
  onLimitReached: () => void;
}

export function PortfolioBuilder({
  items,
  mode,
  rawTotal,
  wasNormalized,
  onModeChange,
  onAddHolding,
  onUpdateHoldingValue,
  onRemoveHolding,
  onNormalizeWeights,
  onClearAll,
  onLimitReached,
}: PortfolioBuilderProps) {
  const [query, setQuery] = useState("");
  const [amountInput, setAmountInput] = useState(
    mode === "percent" ? "20" : "10000"
  );
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [highlightedIdx, setHighlightedIdx] = useState(0);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setAmountInput(mode === "percent" ? "20" : "10000");
  }, [mode]);

  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (
        containerRef.current &&
        !containerRef.current.contains(e.target as Node)
      ) {
        setDropdownOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const filteredSuggestions = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) {
      // Show top popular ETFs and stocks when empty
      return ALL_SUGGESTIONS.slice(0, 10);
    }
    const matches = ALL_SUGGESTIONS.filter(
      (s) =>
        s.ticker.toLowerCase().includes(q) ||
        s.name.toLowerCase().includes(q) ||
        s.meta.toLowerCase().includes(q)
    );
    // Prioritize exact prefix matches on ticker
    return matches
      .sort((a, b) => {
        const aStarts = a.ticker.toLowerCase().startsWith(q) ? 0 : 1;
        const bStarts = b.ticker.toLowerCase().startsWith(q) ? 0 : 1;
        if (aStarts !== bStarts) return aStarts - bStarts;
        if (a.type !== b.type) return a.type === "ETF" ? -1 : 1;
        return a.ticker.localeCompare(b.ticker);
      })
      .slice(0, 8);
  }, [query]);

  const normalizedQuery = normalizeTicker(query);
  const hasExactSuggestion = ALL_SUGGESTIONS.some(
    (s) => s.ticker === normalizedQuery
  );
  const canAddCustomTicker =
    normalizedQuery.length >= 1 &&
    normalizedQuery.length <= 8 &&
    /^[A-Z0-9.\-]+$/.test(normalizedQuery) &&
    !hasExactSuggestion;

  const isAtFreeLimit = items.length >= FREE_HOLDINGS_LIMIT;

  function commitAdd(rawTicker: string) {
    const ticker = normalizeTicker(rawTicker);
    if (!ticker) return;

    const alreadyExists = items.some((i) => i.ticker === ticker);
    if (!alreadyExists && isAtFreeLimit) {
      setDropdownOpen(false);
      onLimitReached();
      return;
    }

    const parsedValue = parseFloat(amountInput);
    const safeValue =
      Number.isFinite(parsedValue) && parsedValue > 0
        ? parsedValue
        : mode === "percent"
          ? 20
          : 10000;

    onAddHolding(ticker, safeValue);
    setQuery("");
    setDropdownOpen(false);
    setHighlightedIdx(0);
  }

  function handleSelectSuggestion(s: SearchSuggestion) {
    commitAdd(s.ticker);
  }

  function handleFormSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!query.trim()) {
      if (isAtFreeLimit) {
        onLimitReached();
      }
      return;
    }
    if (
      dropdownOpen &&
      filteredSuggestions.length > 0 &&
      !canAddCustomTicker
    ) {
      commitAdd(filteredSuggestions[highlightedIdx]?.ticker ?? query);
    } else {
      commitAdd(query);
    }
  }

  function handleKeyDown(e: React.KeyboardEvent<HTMLInputElement>) {
    if (!dropdownOpen) {
      if (e.key === "ArrowDown") {
        setDropdownOpen(true);
      }
      return;
    }
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setHighlightedIdx((prev) =>
        Math.min(prev + 1, Math.max(0, filteredSuggestions.length - 1))
      );
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setHighlightedIdx((prev) => Math.max(prev - 1, 0));
    } else if (e.key === "Escape") {
      setDropdownOpen(false);
    }
  }

  return (
    <section className="rounded-2xl border border-slate-200 bg-white shadow-xs">
      {/* Header */}
      <div className="flex flex-col gap-3 border-b border-slate-100 px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap items-center gap-2.5">
          <h2 className="text-base font-semibold tracking-tight text-slate-900">
            Portfolio Builder
          </h2>
          <span
            className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-xs font-medium ${
              isAtFreeLimit
                ? "border-amber-200 bg-amber-50 text-amber-800"
                : "border-slate-200 bg-slate-50 text-slate-600"
            }`}
          >
            {isAtFreeLimit && <Lock className="h-3 w-3" />}
            {items.length} / {FREE_HOLDINGS_LIMIT} free holdings
          </span>
        </div>

        {/* Input Mode Toggle */}
        <div className="flex items-center gap-2">
          <div
            className="inline-flex rounded-lg border border-slate-200 bg-slate-50 p-0.5"
            role="group"
            aria-label="Allocation input mode"
          >
            <button
              type="button"
              onClick={() => onModeChange("percent")}
              className={`inline-flex items-center gap-1 rounded-md px-3 py-1.5 text-xs font-medium transition ${
                mode === "percent"
                  ? "bg-white text-slate-900 shadow-2xs"
                  : "text-slate-600 hover:text-slate-900"
              }`}
            >
              <Percent className="h-3.5 w-3.5" />
              Weight (%)
            </button>
            <button
              type="button"
              onClick={() => onModeChange("dollar")}
              className={`inline-flex items-center gap-1 rounded-md px-3 py-1.5 text-xs font-medium transition ${
                mode === "dollar"
                  ? "bg-white text-slate-900 shadow-2xs"
                  : "text-slate-600 hover:text-slate-900"
              }`}
            >
              <DollarSign className="h-3.5 w-3.5" />
              Amount ($)
            </button>
          </div>
        </div>
      </div>

      {/* Add Holding Form */}
      <form
        onSubmit={handleFormSubmit}
        className="border-b border-slate-100 bg-slate-50/50 px-5 py-4"
      >
        <div className="flex flex-col gap-3 sm:flex-row">
          {/* Autocomplete Ticker Search */}
          <div className="relative flex-1" ref={containerRef}>
            <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={query}
              onFocus={() => {
                setDropdownOpen(true);
                setHighlightedIdx(0);
              }}
              onChange={(e) => {
                setQuery(e.target.value);
                setDropdownOpen(true);
                setHighlightedIdx(0);
              }}
              onKeyDown={handleKeyDown}
              placeholder="Search ETF or US stock (e.g. VOO, QQQ, SCHD, NVDA, AAPL)..."
              className="w-full rounded-xl border border-slate-200 bg-white py-2.5 pr-4 pl-10 text-sm text-slate-900 placeholder:text-slate-400 transition focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20 focus:outline-none"
              aria-label="Add ETF or stock ticker"
            />

            {dropdownOpen && (
              <div className="absolute right-0 left-0 z-20 mt-1.5 max-h-72 overflow-y-auto rounded-xl border border-slate-200 bg-white p-1.5 shadow-lg">
                {filteredSuggestions.map((s, idx) => {
                  const isSelected = idx === highlightedIdx;
                  return (
                    <button
                      key={`${s.type}-${s.ticker}`}
                      type="button"
                      onMouseEnter={() => setHighlightedIdx(idx)}
                      onClick={() => handleSelectSuggestion(s)}
                      className={`flex w-full items-center justify-between rounded-lg px-3 py-2 text-left transition ${
                        isSelected ? "bg-emerald-50/80" : "hover:bg-slate-50"
                      }`}
                    >
                      <div className="flex min-w-0 items-center gap-2.5">
                        <span className="inline-flex w-14 shrink-0 items-center justify-center rounded-md bg-slate-100 px-1.5 py-0.5 font-mono text-xs font-semibold text-slate-900">
                          {s.ticker}
                        </span>
                        <div className="min-w-0">
                          <p className="truncate text-sm font-medium text-slate-900">
                            {s.name}
                          </p>
                          <p className="truncate text-xs text-slate-500">
                            {s.meta}
                          </p>
                        </div>
                      </div>
                      <span
                        className={`ml-2 shrink-0 rounded-full px-2 py-0.5 text-[11px] font-medium ${
                          s.type === "ETF"
                            ? "bg-emerald-50 text-emerald-700"
                            : "bg-slate-100 text-slate-600"
                        }`}
                      >
                        {s.type}
                      </span>
                    </button>
                  );
                })}

                {canAddCustomTicker && (
                  <button
                    type="button"
                    onClick={() => commitAdd(normalizedQuery)}
                    className="flex w-full items-center justify-between rounded-lg px-3 py-2 text-left transition hover:bg-emerald-50/80"
                  >
                    <div className="flex items-center gap-2.5">
                      <span className="inline-flex w-14 shrink-0 items-center justify-center rounded-md bg-emerald-100 px-1.5 py-0.5 font-mono text-xs font-semibold text-emerald-800">
                        {normalizedQuery}
                      </span>
                      <div>
                        <p className="text-sm font-medium text-slate-900">
                          Add &ldquo;{normalizedQuery}&rdquo; as Individual US
                          Stock
                        </p>
                        <p className="text-xs text-slate-500">
                          100% direct look-through exposure · 0.00% ER
                        </p>
                      </div>
                    </div>
                    <span className="rounded-full bg-slate-100 px-2 py-0.5 text-[11px] font-medium text-slate-600">
                      Direct
                    </span>
                  </button>
                )}

                {filteredSuggestions.length === 0 && !canAddCustomTicker && (
                  <div className="px-3 py-4 text-center text-xs text-slate-500">
                    Type any valid US ticker symbol (e.g. VOO, QQQ, NVDA) to add
                    it.
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Value Input */}
          <div className="relative w-full sm:w-36">
            <span className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-sm font-medium text-slate-400">
              {mode === "dollar" ? "$" : "%"}
            </span>
            <input
              type="number"
              min="0"
              step="any"
              value={amountInput}
              onChange={(e) => setAmountInput(e.target.value)}
              placeholder={mode === "dollar" ? "10000" : "20"}
              className="w-full rounded-xl border border-slate-200 bg-white py-2.5 pr-3 pl-8 text-sm font-medium tabular-nums text-slate-900 transition focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20 focus:outline-none"
              aria-label={
                mode === "dollar" ? "Dollar amount" : "Percentage weight"
              }
            />
          </div>

          {/* Submit Button */}
          <button
            type="submit"
            className={`inline-flex shrink-0 items-center justify-center gap-1.5 rounded-xl px-4 py-2.5 text-sm font-medium shadow-2xs transition ${
              isAtFreeLimit
                ? "bg-slate-900 text-white hover:bg-slate-800"
                : "bg-emerald-600 text-white hover:bg-emerald-700"
            }`}
          >
            {isAtFreeLimit ? (
              <>
                <Sparkles className="h-4 w-4 text-emerald-400" />
                <span>Add (Pro)</span>
              </>
            ) : (
              <>
                <Plus className="h-4 w-4" />
                <span>Add Holding</span>
              </>
            )}
          </button>
        </div>
      </form>

      {/* Holdings Rows */}
      <div className="divide-y divide-slate-100">
        {items.length === 0 ? (
          <div className="px-5 py-10 text-center">
            <p className="text-sm font-medium text-slate-700">
              Your portfolio is empty
            </p>
            <p className="mt-1 text-xs text-slate-500">
              Add an ETF or stock above, or pick one of the one-click presets
              above to run an instant X-Ray.
            </p>
          </div>
        ) : (
          items.map((item) => {
            const meta = getInstrumentMeta(item.ticker);
            const isEtf = Boolean(ETF_DATA[item.ticker]);
            const effectivePct =
              rawTotal > 0 ? (item.value / rawTotal) * 100 : 0;

            return (
              <div
                key={item.id}
                className="flex flex-col gap-3 px-5 py-3.5 transition hover:bg-slate-50/70 sm:flex-row sm:items-center sm:justify-between"
              >
                <div className="flex min-w-0 items-center gap-3">
                  <div className="flex h-10 w-16 shrink-0 items-center justify-center rounded-lg border border-slate-200 bg-slate-50 font-mono text-sm font-semibold text-slate-900">
                    {meta.ticker}
                  </div>
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <p className="truncate text-sm font-medium text-slate-900">
                        {meta.name}
                      </p>
                      <span
                        className={`shrink-0 rounded-full px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide ${
                          isEtf
                            ? "bg-emerald-50 text-emerald-700"
                            : "bg-slate-100 text-slate-600"
                        }`}
                      >
                        {isEtf ? "ETF" : "Stock"}
                      </span>
                    </div>
                    <p className="text-xs text-slate-500">
                      {isEtf
                        ? `Expense Ratio: ${meta.expenseRatio.toFixed(2)}% · ${ETF_DATA[item.ticker].totalHoldingsCount.toLocaleString()} holdings`
                        : `Direct Equity · 0.00% ER · ${meta.sector ?? "Other"}`}
                    </p>
                  </div>
                </div>

                <div className="flex items-center justify-end gap-3">
                  <div className="relative w-32">
                    <span className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-xs font-medium text-slate-400">
                      {mode === "dollar" ? "$" : "%"}
                    </span>
                    <input
                      type="number"
                      min="0"
                      step="any"
                      value={item.value === 0 ? "" : item.value}
                      onChange={(e) => {
                        const v = parseFloat(e.target.value);
                        onUpdateHoldingValue(
                          item.id,
                          Number.isFinite(v) && v >= 0 ? v : 0
                        );
                      }}
                      className="w-full rounded-lg border border-slate-200 bg-white py-1.5 pr-3 pl-7 text-right text-sm font-medium tabular-nums text-slate-900 transition focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20 focus:outline-none"
                      aria-label={`${meta.ticker} allocation`}
                    />
                  </div>

                  <div className="w-16 text-right">
                    <span className="text-xs font-medium tabular-nums text-slate-500">
                      {effectivePct.toFixed(1)}%
                    </span>
                    <p className="text-[10px] text-slate-400">effective</p>
                  </div>

                  <button
                    type="button"
                    onClick={() => onRemoveHolding(item.id)}
                    className="rounded-lg p-1.5 text-slate-400 transition hover:bg-rose-50 hover:text-rose-600"
                    aria-label={`Remove ${meta.ticker}`}
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* Footer Summary */}
      <div className="flex flex-col gap-2.5 border-t border-slate-100 bg-slate-50/40 px-5 py-3.5 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap items-center gap-3">
          <div className="text-sm font-medium text-slate-700">
            {mode === "dollar" ? (
              <>
                Total Portfolio:{" "}
                <span className="font-semibold tabular-nums text-slate-900">
                  $
                  {rawTotal.toLocaleString(undefined, {
                    maximumFractionDigits: 0,
                  })}
                </span>
              </>
            ) : (
              <>
                Total Weight:{" "}
                <span
                  className={`font-semibold tabular-nums ${
                    wasNormalized ? "text-amber-700" : "text-emerald-700"
                  }`}
                >
                  {rawTotal.toFixed(1)}%
                </span>
              </>
            )}
          </div>

          {wasNormalized && (
            <div className="inline-flex items-center gap-1.5 rounded-full border border-amber-200 bg-amber-50 px-2.5 py-1 text-xs text-amber-800">
              <AlertCircle className="h-3.5 w-3.5 shrink-0" />
              <span>
                Weights don&apos;t total 100% — auto-normalized for analysis.
              </span>
              <button
                type="button"
                onClick={onNormalizeWeights}
                className="ml-1 font-semibold underline decoration-amber-400 underline-offset-2 hover:text-amber-950"
              >
                Normalize
              </button>
            </div>
          )}
        </div>

        {items.length > 0 && (
          <button
            type="button"
            onClick={onClearAll}
            className="self-start text-xs font-medium text-slate-500 transition hover:text-slate-800 sm:self-auto"
          >
            Clear all
          </button>
        )}
      </div>
    </section>
  );
}
