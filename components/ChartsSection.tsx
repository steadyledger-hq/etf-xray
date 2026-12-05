"use client";

import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import {
  AggregatedHolding,
  SectorAllocationItem,
  XRayResult,
} from "@/lib/xrayEngine";

interface ChartsSectionProps {
  result: XRayResult;
}

interface HoldingsTooltipProps {
  active?: boolean;
  payload?: ReadonlyArray<{ payload: AggregatedHolding }>;
  hasDollars: boolean;
}

function HoldingsCustomTooltip({
  active,
  payload,
  hasDollars,
}: HoldingsTooltipProps) {
  if (!active || !payload || payload.length === 0) return null;
  const item = payload[0].payload;

  return (
    <div className="min-w-56 rounded-xl border border-slate-200 bg-white p-3.5 shadow-lg">
      <div className="flex items-start justify-between gap-4 border-b border-slate-100 pb-2">
        <div>
          <div className="flex items-center gap-1.5">
            <span className="font-mono text-sm font-bold text-slate-900">
              {item.ticker}
            </span>
            {item.isOverlapping && (
              <span className="rounded bg-amber-50 px-1.5 py-0.5 text-[10px] font-semibold text-amber-700">
                Overlap
              </span>
            )}
          </div>
          <p className="text-xs text-slate-500">{item.name}</p>
        </div>
        <div className="text-right">
          <p className="text-sm font-bold tabular-nums text-emerald-700">
            {item.totalWeightPct.toFixed(2)}%
          </p>
          {hasDollars && item.estimatedDollars !== null && (
            <p className="text-[11px] font-medium tabular-nums text-slate-500">
              $
              {item.estimatedDollars.toLocaleString(undefined, {
                maximumFractionDigits: 0,
              })}
            </p>
          )}
        </div>
      </div>

      <div className="mt-2 space-y-1">
        <p className="text-[10px] font-semibold tracking-wider text-slate-400 uppercase">
          Exposure Sources
        </p>
        {item.sources.map((src) => (
          <div
            key={`${src.sourceTicker}-${src.isDirect ? "d" : "e"}`}
            className="flex items-center justify-between text-xs"
          >
            <span className="font-medium text-slate-700">
              {src.isDirect ? `${src.sourceTicker} (Direct)` : src.sourceTicker}
            </span>
            <span className="font-mono tabular-nums text-slate-600">
              {src.contributionPct.toFixed(2)}%
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}

interface SectorTooltipProps {
  active?: boolean;
  payload?: ReadonlyArray<{ payload: SectorAllocationItem }>;
  hasDollars: boolean;
}

function SectorCustomTooltip({
  active,
  payload,
  hasDollars,
}: SectorTooltipProps) {
  if (!active || !payload || payload.length === 0) return null;
  const item = payload[0].payload;

  return (
    <div className="rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 shadow-lg">
      <div className="flex items-center gap-2">
        <span
          className="h-2.5 w-2.5 rounded-full"
          style={{ backgroundColor: item.color }}
        />
        <span className="text-xs font-semibold text-slate-900">
          {item.sector}
        </span>
      </div>
      <div className="mt-1 flex items-baseline gap-2">
        <span className="text-sm font-bold tabular-nums text-slate-900">
          {item.weightPct.toFixed(1)}%
        </span>
        {hasDollars && item.estimatedDollars !== null && (
          <span className="text-xs tabular-nums text-slate-500">
            ($
            {item.estimatedDollars.toLocaleString(undefined, {
              maximumFractionDigits: 0,
            })}
            )
          </span>
        )}
      </div>
    </div>
  );
}

export function ChartsSection({ result }: ChartsSectionProps) {
  const hasDollars = result.totalDollarValue !== null;
  const topSector = result.sectorAllocation[0];
  const barChartHeight = Math.max(300, result.top15Holdings.length * 32);

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
      {/* Left: Top 15 Underlying Holdings Horizontal Bar Chart */}
      <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs lg:col-span-7">
        <div className="mb-4 flex flex-col gap-1 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h3 className="text-base font-semibold tracking-tight text-slate-900">
              Top 15 True Underlying Holdings
            </h3>
            <p className="text-xs text-slate-500">
              Combined look-through exposure across all ETFs &amp; direct stocks
              (hover for ETF split)
            </p>
          </div>
          <div className="flex items-center gap-3 text-[11px] font-medium text-slate-500">
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-xs bg-emerald-600" />
              Normal
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-xs bg-amber-500" />
              &gt;10% Risk
            </span>
          </div>
        </div>

        <div style={{ width: "100%", height: barChartHeight }}>
          <ResponsiveContainer width="100%" height="100%">
            <BarChart
              data={result.top15Holdings}
              layout="vertical"
              margin={{ top: 4, right: 28, left: 4, bottom: 4 }}
            >
              <CartesianGrid
                strokeDasharray="3 3"
                horizontal={false}
                stroke="#f1f5f9"
              />
              <XAxis
                type="number"
                tickFormatter={(v: number) => `${v}%`}
                tick={{ fill: "#64748b", fontSize: 11 }}
                axisLine={{ stroke: "#e2e8f0" }}
                tickLine={false}
              />
              <YAxis
                type="category"
                dataKey="ticker"
                width={66}
                tick={{
                  fill: "#0f172a",
                  fontSize: 12,
                  fontWeight: 600,
                }}
                axisLine={false}
                tickLine={false}
              />
              <Tooltip
                cursor={{ fill: "#f8fafc" }}
                content={({ active, payload }) => (
                  <HoldingsCustomTooltip
                    active={active}
                    payload={
                      payload as ReadonlyArray<{ payload: AggregatedHolding }>
                    }
                    hasDollars={hasDollars}
                  />
                )}
              />
              <Bar dataKey="totalWeightPct" radius={[0, 6, 6, 0]} barSize={18}>
                {result.top15Holdings.map((entry) => {
                  const barColor =
                    entry.totalWeightPct >= 15
                      ? "#e11d48"
                      : entry.totalWeightPct > 10
                        ? "#d97706"
                        : "#059669";
                  return <Cell key={entry.ticker} fill={barColor} />;
                })}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Right: True Sector Allocation Donut Chart */}
      <div className="flex flex-col rounded-2xl border border-slate-200 bg-white p-5 shadow-xs lg:col-span-5">
        <div className="mb-2">
          <h3 className="text-base font-semibold tracking-tight text-slate-900">
            True Sector Allocation
          </h3>
          <p className="text-xs text-slate-500">
            Weighted full-fund sector breakdown across your portfolio
          </p>
        </div>

        <div className="relative mx-auto h-60 w-full max-w-xs">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={result.sectorAllocation}
                dataKey="weightPct"
                nameKey="sector"
                cx="50%"
                cy="50%"
                innerRadius={64}
                outerRadius={94}
                paddingAngle={1.5}
                stroke="#ffffff"
                strokeWidth={2}
              >
                {result.sectorAllocation.map((entry) => (
                  <Cell key={entry.sector} fill={entry.color} />
                ))}
              </Pie>
              <Tooltip
                content={({ active, payload }) => (
                  <SectorCustomTooltip
                    active={active}
                    payload={
                      payload as ReadonlyArray<{
                        payload: SectorAllocationItem;
                      }>
                    }
                    hasDollars={hasDollars}
                  />
                )}
              />
            </PieChart>
          </ResponsiveContainer>

          {topSector && (
            <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center text-center">
              <span className="text-[11px] font-medium text-slate-400 uppercase">
                Top Sector
              </span>
              <span className="mt-0.5 text-xl font-bold tabular-nums text-slate-900">
                {topSector.weightPct.toFixed(1)}%
              </span>
              <span className="max-w-28 truncate text-[11px] font-medium text-slate-600">
                {topSector.sector}
              </span>
            </div>
          )}
        </div>

        {/* Clean Sector Legend List */}
        <div className="mt-3 flex-1 space-y-2 border-t border-slate-100 pt-3">
          {result.sectorAllocation.map((item) => {
            const isTechWarning =
              item.sector === "Technology" && item.weightPct > 40;
            return (
              <div
                key={item.sector}
                className="flex items-center justify-between text-xs"
              >
                <div className="flex min-w-0 items-center gap-2">
                  <span
                    className="h-2.5 w-2.5 shrink-0 rounded-full"
                    style={{ backgroundColor: item.color }}
                  />
                  <span className="truncate font-medium text-slate-700">
                    {item.sector}
                  </span>
                  {isTechWarning && (
                    <span className="rounded bg-amber-50 px-1.5 py-0.5 text-[10px] font-semibold text-amber-700">
                      &gt;40%
                    </span>
                  )}
                </div>
                <div className="flex shrink-0 items-center gap-2 tabular-nums">
                  {hasDollars && item.estimatedDollars !== null && (
                    <span className="text-slate-400">
                      $
                      {item.estimatedDollars.toLocaleString(undefined, {
                        maximumFractionDigits: 0,
                      })}
                    </span>
                  )}
                  <span className="w-11 text-right font-semibold text-slate-900">
                    {item.weightPct.toFixed(1)}%
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
