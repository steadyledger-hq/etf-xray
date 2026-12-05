"use client";

import {
  Activity,
  Crosshair,
  GitCompareArrows,
  PieChart as PieChartIcon,
} from "lucide-react";
import { XRayResult } from "@/lib/xrayEngine";

interface KpiCardsProps {
  result: XRayResult;
}

export function KpiCards({ result }: KpiCardsProps) {
  const overlapStyles = {
    Low: {
      badge: "border-emerald-200 bg-emerald-50 text-emerald-700",
      dot: "bg-emerald-500",
    },
    Moderate: {
      badge: "border-amber-200 bg-amber-50 text-amber-800",
      dot: "bg-amber-500",
    },
    High: {
      badge: "border-rose-200 bg-rose-50 text-rose-700",
      dot: "bg-rose-500",
    },
  }[result.overlapLevel];

  const maxStock = result.maxExposureStock;
  const isMaxStockRisky = maxStock ? maxStock.totalWeightPct > 10 : false;

  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
      {/* KPI 1: Top 10 Concentration */}
      <div className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
        <div className="flex items-center justify-between">
          <span className="text-xs font-medium tracking-wide text-slate-500 uppercase">
            Top 10 Concentration
          </span>
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-slate-50 text-slate-500">
            <PieChartIcon className="h-4 w-4" />
          </div>
        </div>
        <div className="mt-3">
          <div className="text-2xl font-semibold tracking-tight tabular-nums text-slate-900">
            {result.top10ConcentrationPct.toFixed(1)}%
          </div>
          <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-slate-100">
            <div
              className="h-full rounded-full bg-emerald-600 transition-all duration-300"
              style={{
                width: `${Math.min(100, result.top10ConcentrationPct)}%`,
              }}
            />
          </div>
          <p className="mt-2 text-xs text-slate-500">
            Weight in your top 10 underlying stocks
          </p>
        </div>
      </div>

      {/* KPI 2: Effective Expense Ratio */}
      <div className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
        <div className="flex items-center justify-between">
          <span className="text-xs font-medium tracking-wide text-slate-500 uppercase">
            Effective Expense Ratio
          </span>
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-slate-50 text-slate-500">
            <Activity className="h-4 w-4" />
          </div>
        </div>
        <div className="mt-3">
          <div className="text-2xl font-semibold tracking-tight tabular-nums text-slate-900">
            {result.effectiveExpenseRatio.toFixed(2)}%
          </div>
          <p className="mt-2 text-xs text-slate-500">
            {result.estimatedAnnualFee !== null ? (
              <>
                Est.{" "}
                <span className="font-medium tabular-nums text-slate-700">
                  $
                  {result.estimatedAnnualFee.toLocaleString(undefined, {
                    minimumFractionDigits: 0,
                    maximumFractionDigits: 0,
                  })}
                  /yr
                </span>{" "}
                in weighted fund fees
              </>
            ) : (
              <>
                $
                {(result.effectiveExpenseRatio * 100).toFixed(0)} per $10,000
                invested annually
              </>
            )}
          </p>
        </div>
      </div>

      {/* KPI 3: Overlap Score */}
      <div className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
        <div className="flex items-center justify-between">
          <span className="text-xs font-medium tracking-wide text-slate-500 uppercase">
            Overlap Score
          </span>
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-slate-50 text-slate-500">
            <GitCompareArrows className="h-4 w-4" />
          </div>
        </div>
        <div className="mt-3">
          <div className="flex items-center gap-2.5">
            <span
              className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-sm font-semibold ${overlapStyles.badge}`}
            >
              <span className={`h-2 w-2 rounded-full ${overlapStyles.dot}`} />
              {result.overlapLevel}
            </span>
            {result.overlappingStocksCount > 0 && (
              <span className="text-sm font-semibold tabular-nums text-slate-700">
                {result.overlappingWeightPct.toFixed(1)}%
              </span>
            )}
          </div>
          <p className="mt-2.5 text-xs text-slate-500">
            {result.overlappingStocksCount > 0
              ? `${result.overlappingStocksCount} stocks held across multiple positions`
              : "No shared top holdings detected"}
          </p>
        </div>
      </div>

      {/* KPI 4: Single-Stock Max Exposure */}
      <div className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
        <div className="flex items-center justify-between">
          <span className="text-xs font-medium tracking-wide text-slate-500 uppercase">
            Single-Stock Max Exposure
          </span>
          <div
            className={`flex h-8 w-8 items-center justify-center rounded-lg ${
              isMaxStockRisky
                ? "bg-amber-50 text-amber-600"
                : "bg-slate-50 text-slate-500"
            }`}
          >
            <Crosshair className="h-4 w-4" />
          </div>
        </div>
        <div className="mt-3">
          {maxStock ? (
            <>
              <div className="flex items-baseline gap-1.5">
                <span className="font-mono text-2xl font-semibold tracking-tight text-slate-900">
                  {maxStock.ticker}:
                </span>
                <span
                  className={`text-2xl font-semibold tracking-tight tabular-nums ${
                    maxStock.totalWeightPct >= 15
                      ? "text-rose-600"
                      : isMaxStockRisky
                        ? "text-amber-600"
                        : "text-emerald-600"
                  }`}
                >
                  {maxStock.totalWeightPct.toFixed(1)}%
                </span>
              </div>
              <p className="mt-2 truncate text-xs text-slate-500">
                {maxStock.name} ·{" "}
                {maxStock.sources.length === 1
                  ? `via ${maxStock.sources[0].sourceTicker}`
                  : `across ${maxStock.sources.length} positions`}
              </p>
            </>
          ) : (
            <div className="text-2xl font-semibold text-slate-400">—</div>
          )}
        </div>
      </div>
    </div>
  );
}
