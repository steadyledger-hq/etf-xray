"use client";

import { useMemo, useState } from "react";
import { Download, Filter, Search } from "lucide-react";
import { XRayResult } from "@/lib/xrayEngine";

interface HoldingsTableProps {
  result: XRayResult;
  onExportClick: () => void;
}

export function HoldingsTable({ result, onExportClick }: HoldingsTableProps) {
  const [searchQuery, setSearchQuery] = useState("");
  const [overlapOnly, setOverlapOnly] = useState(false);

  const hasDollars = result.totalDollarValue !== null;

  const filteredHoldings = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return result.underlyingHoldings.filter((h) => {
      if (overlapOnly && !h.isOverlapping) return false;
      if (!q) return true;
      return (
        h.ticker.toLowerCase().includes(q) ||
        h.name.toLowerCase().includes(q) ||
        h.sector.toLowerCase().includes(q) ||
        h.sources.some((s) => s.sourceTicker.toLowerCase().includes(q))
      );
    });
  }, [result.underlyingHoldings, searchQuery, overlapOnly]);

  return (
    <section className="rounded-2xl border border-slate-200 bg-white shadow-xs">
      {/* Header & Controls */}
      <div className="flex flex-col gap-3 border-b border-slate-100 px-5 py-4 md:flex-row md:items-center md:justify-between">
        <div>
          <div className="flex items-center gap-2">
            <h3 className="text-base font-semibold tracking-tight text-slate-900">
              Underlying Holdings Breakdown
            </h3>
            <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-medium tabular-nums text-slate-600">
              {filteredHoldings.length} stocks
            </span>
          </div>
          <p className="mt-0.5 text-xs text-slate-500">
            Sorted by true look-through weight · Top-15 ETF holdings + 100% of
            direct equities ({result.trackedCoveragePct.toFixed(0)}% of
            portfolio mapped)
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="relative flex-1 sm:w-60 sm:flex-initial">
            <Search className="pointer-events-none absolute top-1/2 left-3 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Filter ticker, name, or ETF..."
              className="w-full rounded-lg border border-slate-200 bg-slate-50/70 py-1.5 pr-3 pl-8 text-xs text-slate-900 placeholder:text-slate-400 transition focus:border-emerald-500 focus:bg-white focus:ring-2 focus:ring-emerald-500/20 focus:outline-none"
            />
          </div>

          <button
            type="button"
            onClick={() => setOverlapOnly((prev) => !prev)}
            className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-medium transition ${
              overlapOnly
                ? "border-emerald-200 bg-emerald-50 text-emerald-700"
                : "border-slate-200 bg-white text-slate-600 hover:bg-slate-50"
            }`}
          >
            <Filter className="h-3.5 w-3.5" />
            Overlap Only ({result.overlappingStocksCount})
          </button>

          <button
            type="button"
            onClick={onExportClick}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 transition hover:bg-slate-50"
          >
            <Download className="h-3.5 w-3.5 text-slate-500" />
            CSV / PDF
          </button>
        </div>
      </div>

      {/* Table */}
      <div className="overflow-x-auto">
        <table className="w-full border-collapse text-left">
          <thead>
            <tr className="border-b border-slate-100 bg-slate-50/60 text-[11px] font-semibold tracking-wider text-slate-500 uppercase">
              <th className="py-3 pr-3 pl-5">#</th>
              <th className="px-3 py-3">Underlying Stock</th>
              <th className="hidden px-3 py-3 sm:table-cell">Sector</th>
              <th className="px-3 py-3 text-right">True Weight</th>
              {hasDollars && (
                <th className="px-3 py-3 text-right">Est. Value</th>
              )}
              <th className="py-3 pr-5 pl-3">Source Breakdown</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 text-sm">
            {filteredHoldings.length === 0 ? (
              <tr>
                <td
                  colSpan={hasDollars ? 6 : 5}
                  className="px-5 py-8 text-center text-xs text-slate-500"
                >
                  No underlying holdings match your current filter.
                </td>
              </tr>
            ) : (
              filteredHoldings.map((holding, idx) => {
                const isHighRisk = holding.totalWeightPct > 10;
                return (
                  <tr
                    key={holding.ticker}
                    className="transition hover:bg-slate-50/70"
                  >
                    <td className="py-3 pr-3 pl-5 font-mono text-xs tabular-nums text-slate-400">
                      {idx + 1}
                    </td>

                    <td className="px-3 py-3">
                      <div className="flex items-center gap-2">
                        <span className="font-mono text-sm font-semibold text-slate-900">
                          {holding.ticker}
                        </span>
                        {holding.isOverlapping && (
                          <span
                            title="Held in multiple funds or positions"
                            className="rounded-full bg-amber-50 px-1.5 py-0.5 text-[10px] font-semibold text-amber-700"
                          >
                            Overlap
                          </span>
                        )}
                      </div>
                      <p className="text-xs text-slate-500">{holding.name}</p>
                    </td>

                    <td className="hidden px-3 py-3 sm:table-cell">
                      <span className="inline-flex rounded-full border border-slate-200 bg-slate-50 px-2.5 py-0.5 text-[11px] font-medium text-slate-600">
                        {holding.sector}
                      </span>
                    </td>

                    <td className="px-3 py-3 text-right">
                      <div className="flex flex-col items-end">
                        <span
                          className={`font-semibold tabular-nums ${
                            holding.totalWeightPct >= 15
                              ? "text-rose-600"
                              : isHighRisk
                                ? "text-amber-600"
                                : "text-slate-900"
                          }`}
                        >
                          {holding.totalWeightPct.toFixed(2)}%
                        </span>
                        <div className="mt-1 h-1 w-16 overflow-hidden rounded-full bg-slate-100">
                          <div
                            className={`h-full rounded-full ${
                              holding.totalWeightPct >= 15
                                ? "bg-rose-500"
                                : isHighRisk
                                  ? "bg-amber-500"
                                  : "bg-emerald-600"
                            }`}
                            style={{
                              width: `${Math.min(100, holding.totalWeightPct * 4)}%`,
                            }}
                          />
                        </div>
                      </div>
                    </td>

                    {hasDollars && (
                      <td className="px-3 py-3 text-right font-medium tabular-nums text-slate-700">
                        $
                        {(holding.estimatedDollars ?? 0).toLocaleString(
                          undefined,
                          { maximumFractionDigits: 0 }
                        )}
                      </td>
                    )}

                    <td className="py-3 pr-5 pl-3">
                      <div className="flex flex-wrap items-center gap-1.5">
                        {holding.sources.map((src, srcIdx) => (
                          <span
                            key={`${src.sourceTicker}-${src.isDirect ? "d" : "e"}`}
                            className="inline-flex items-center gap-1 text-xs"
                          >
                            {srcIdx > 0 && (
                              <span className="text-slate-300">+</span>
                            )}
                            <span
                              className={`inline-flex items-center gap-1 rounded-md border px-2 py-0.5 font-mono text-[11px] font-medium tabular-nums ${
                                src.isDirect
                                  ? "border-emerald-200 bg-emerald-50 text-emerald-800"
                                  : "border-slate-200 bg-white text-slate-700"
                              }`}
                            >
                              {src.isDirect
                                ? `${src.sourceTicker} Direct`
                                : src.sourceTicker}{" "}
                              <span className="text-slate-400">
                                ({src.contributionPct.toFixed(1)}%)
                              </span>
                            </span>
                          </span>
                        ))}
                      </div>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>
    </section>
  );
}
