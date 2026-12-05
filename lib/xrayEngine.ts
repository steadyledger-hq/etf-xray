import {
  ETF_DATA,
  POPULAR_STOCKS,
  SECTOR_COLORS,
  Sector,
} from "@/data/etfData";

export type InputMode = "percent" | "dollar";

export interface PortfolioItem {
  id: string;
  ticker: string;
  value: number;
}

export interface HoldingSource {
  sourceTicker: string;
  contributionPct: number;
  isDirect: boolean;
}

export interface AggregatedHolding {
  ticker: string;
  name: string;
  sector: Sector;
  totalWeightPct: number;
  estimatedDollars: number | null;
  sources: HoldingSource[];
  isOverlapping: boolean;
}

export interface SectorAllocationItem {
  sector: Sector;
  weightPct: number;
  estimatedDollars: number | null;
  color: string;
}

export interface RiskAlert {
  id: string;
  severity: "warning" | "high";
  title: string;
  description: string;
  metric: string;
}

export type OverlapLevel = "Low" | "Moderate" | "High";

export interface XRayResult {
  validItemsCount: number;
  rawTotal: number;
  totalDollarValue: number | null;
  wasNormalized: boolean;
  top10ConcentrationPct: number;
  effectiveExpenseRatio: number;
  estimatedAnnualFee: number | null;
  overlapLevel: OverlapLevel;
  overlappingWeightPct: number;
  overlappingStocksCount: number;
  maxExposureStock: AggregatedHolding | null;
  techSectorPct: number;
  trackedCoveragePct: number;
  underlyingHoldings: AggregatedHolding[];
  top15Holdings: AggregatedHolding[];
  sectorAllocation: SectorAllocationItem[];
  riskAlerts: RiskAlert[];
}

export function normalizeTicker(raw: string): string {
  return raw.trim().toUpperCase();
}

export function getInstrumentMeta(rawTicker: string): {
  ticker: string;
  name: string;
  type: "ETF" | "Stock";
  expenseRatio: number;
  sector?: Sector;
} {
  const ticker = normalizeTicker(rawTicker);
  if (ETF_DATA[ticker]) {
    return {
      ticker,
      name: ETF_DATA[ticker].name,
      type: "ETF",
      expenseRatio: ETF_DATA[ticker].expenseRatio,
    };
  }
  if (POPULAR_STOCKS[ticker]) {
    return {
      ticker,
      name: POPULAR_STOCKS[ticker].name,
      type: "Stock",
      expenseRatio: 0,
      sector: POPULAR_STOCKS[ticker].sector,
    };
  }
  return {
    ticker,
    name: `${ticker} (Direct Equity)`,
    type: "Stock",
    expenseRatio: 0,
    sector: "Other",
  };
}

export function computeXRay(
  items: PortfolioItem[],
  mode: InputMode
): XRayResult {
  // Combine duplicate tickers in input cleanly while preserving positive values
  const validItems = items
    .map((item) => ({
      ...item,
      ticker: normalizeTicker(item.ticker),
      value: Number.isFinite(item.value) ? Math.max(0, item.value) : 0,
    }))
    .filter((item) => item.ticker.length > 0 && item.value > 0);

  const rawTotal = validItems.reduce((sum, item) => sum + item.value, 0);

  if (validItems.length === 0 || rawTotal <= 0) {
    return {
      validItemsCount: 0,
      rawTotal: 0,
      totalDollarValue: mode === "dollar" ? 0 : null,
      wasNormalized: false,
      top10ConcentrationPct: 0,
      effectiveExpenseRatio: 0,
      estimatedAnnualFee: mode === "dollar" ? 0 : null,
      overlapLevel: "Low",
      overlappingWeightPct: 0,
      overlappingStocksCount: 0,
      maxExposureStock: null,
      techSectorPct: 0,
      trackedCoveragePct: 0,
      underlyingHoldings: [],
      top15Holdings: [],
      sectorAllocation: [],
      riskAlerts: [],
    };
  }

  const wasNormalized =
    mode === "percent" && Math.abs(rawTotal - 100) > 0.05;
  const totalDollarValue = mode === "dollar" ? rawTotal : null;

  // Consolidate duplicate portfolio rows of the same ticker
  const consolidatedByTicker = new Map<string, number>();
  for (const item of validItems) {
    consolidatedByTicker.set(
      item.ticker,
      (consolidatedByTicker.get(item.ticker) ?? 0) + item.value
    );
  }

  const underlyingMap = new Map<
    string,
    {
      ticker: string;
      name: string;
      sector: Sector;
      totalWeightPct: number;
      sources: Map<string, HoldingSource>;
    }
  >();

  const sectorMap = new Map<Sector, number>();
  let effectiveExpenseRatio = 0;
  let trackedCoveragePct = 0;

  for (const [ticker, combinedValue] of consolidatedByTicker.entries()) {
    const portfolioFraction = combinedValue / rawTotal; // 0..1
    const etf = ETF_DATA[ticker];

    if (etf) {
      effectiveExpenseRatio += portfolioFraction * etf.expenseRatio;

      // Look through top 15 holdings
      let etfTopWeightSum = 0;
      for (const h of etf.holdings) {
        const contributionPct = portfolioFraction * h.weight;
        etfTopWeightSum += h.weight;

        let entry = underlyingMap.get(h.ticker);
        if (!entry) {
          entry = {
            ticker: h.ticker,
            name: h.name,
            sector: h.sector,
            totalWeightPct: 0,
            sources: new Map<string, HoldingSource>(),
          };
          underlyingMap.set(h.ticker, entry);
        }
        entry.totalWeightPct += contributionPct;

        const existingSrc = entry.sources.get(etf.ticker);
        if (existingSrc) {
          existingSrc.contributionPct += contributionPct;
        } else {
          entry.sources.set(etf.ticker, {
            sourceTicker: etf.ticker,
            contributionPct,
            isDirect: false,
          });
        }
      }
      trackedCoveragePct += portfolioFraction * Math.min(100, etfTopWeightSum);

      // Aggregate full-fund sector breakdown
      for (const [sectorKey, sectorPct] of Object.entries(etf.sectors)) {
        if (typeof sectorPct === "number" && sectorPct > 0) {
          const s = sectorKey as Sector;
          sectorMap.set(s, (sectorMap.get(s) ?? 0) + portfolioFraction * sectorPct);
        }
      }
    } else {
      // Individual direct US stock -> 100% pass-through
      const stockMeta = POPULAR_STOCKS[ticker] ?? {
        ticker,
        name: `${ticker} (Direct Stock)`,
        sector: "Other" as Sector,
      };
      const contributionPct = portfolioFraction * 100;
      trackedCoveragePct += contributionPct;

      let entry = underlyingMap.get(stockMeta.ticker);
      if (!entry) {
        entry = {
          ticker: stockMeta.ticker,
          name: stockMeta.name,
          sector: stockMeta.sector,
          totalWeightPct: 0,
          sources: new Map<string, HoldingSource>(),
        };
        underlyingMap.set(stockMeta.ticker, entry);
      }
      entry.totalWeightPct += contributionPct;

      const existingSrc = entry.sources.get(stockMeta.ticker);
      if (existingSrc) {
        existingSrc.contributionPct += contributionPct;
      } else {
        entry.sources.set(stockMeta.ticker, {
          sourceTicker: stockMeta.ticker,
          contributionPct,
          isDirect: true,
        });
      }

      sectorMap.set(
        stockMeta.sector,
        (sectorMap.get(stockMeta.sector) ?? 0) + contributionPct
      );
    }
  }

  // Convert underlying holdings to sorted array
  const underlyingHoldings: AggregatedHolding[] = Array.from(
    underlyingMap.values()
  )
    .map((entry) => {
      const sources = Array.from(entry.sources.values()).sort(
        (a, b) => b.contributionPct - a.contributionPct
      );
      return {
        ticker: entry.ticker,
        name: entry.name,
        sector: entry.sector,
        totalWeightPct: entry.totalWeightPct,
        estimatedDollars:
          totalDollarValue !== null
            ? (entry.totalWeightPct / 100) * totalDollarValue
            : null,
        sources,
        isOverlapping: sources.length >= 2,
      };
    })
    .sort((a, b) => b.totalWeightPct - a.totalWeightPct);

  const top10ConcentrationPct = underlyingHoldings
    .slice(0, 10)
    .reduce((sum, h) => sum + h.totalWeightPct, 0);

  const top15Holdings = underlyingHoldings.slice(0, 15);
  const maxExposureStock = underlyingHoldings[0] ?? null;

  // Overlap score: total portfolio weight held in underlying stocks that appear in >=2 portfolio positions
  const overlappingStocks = underlyingHoldings.filter((h) => h.isOverlapping);
  const overlappingStocksCount = overlappingStocks.length;
  const overlappingWeightPct = overlappingStocks.reduce(
    (sum, h) => sum + h.totalWeightPct,
    0
  );

  let overlapLevel: OverlapLevel = "Low";
  if (consolidatedByTicker.size >= 2) {
    if (overlappingWeightPct >= 38) {
      overlapLevel = "High";
    } else if (overlappingWeightPct >= 18) {
      overlapLevel = "Moderate";
    }
  }

  // Sector allocation normalized to 100% cleanly
  const rawSectorSum = Array.from(sectorMap.values()).reduce((a, b) => a + b, 0);
  const sectorAllocation: SectorAllocationItem[] = Array.from(
    sectorMap.entries()
  )
    .map(([sector, rawPct]) => {
      const weightPct = rawSectorSum > 0 ? (rawPct / rawSectorSum) * 100 : 0;
      return {
        sector,
        weightPct,
        estimatedDollars:
          totalDollarValue !== null
            ? (weightPct / 100) * totalDollarValue
            : null,
        color: SECTOR_COLORS[sector] ?? SECTOR_COLORS.Other,
      };
    })
    .filter((s) => s.weightPct >= 0.05)
    .sort((a, b) => b.weightPct - a.weightPct);

  const techSectorPct =
    sectorAllocation.find((s) => s.sector === "Technology")?.weightPct ?? 0;

  // Risk Alerts
  const riskAlerts: RiskAlert[] = [];

  const concentratedStocks = underlyingHoldings.filter(
    (h) => h.totalWeightPct > 10
  );
  if (concentratedStocks.length > 0) {
    const topConcentrated = concentratedStocks[0];
    const extraCount = concentratedStocks.length - 1;
    const stockList = concentratedStocks
      .slice(0, 3)
      .map((s) => `${s.ticker} (${s.totalWeightPct.toFixed(1)}%)`)
      .join(", ");

    riskAlerts.push({
      id: "single-stock-concentration",
      severity: topConcentrated.totalWeightPct >= 15 ? "high" : "warning",
      title: "Single-Stock Concentration Risk",
      description:
        extraCount > 0
          ? `${concentratedStocks.length} underlying stocks exceed the 10% single-position threshold: ${stockList}. Consider trimming overlapping funds or direct positions.`
          : `${topConcentrated.name} (${topConcentrated.ticker}) accounts for ${topConcentrated.totalWeightPct.toFixed(1)}% of your entire portfolio via ${topConcentrated.sources.map((s) => s.sourceTicker).join(" + ")}, above the 10% prudence threshold.`,
      metric: `${topConcentrated.ticker} ${topConcentrated.totalWeightPct.toFixed(1)}%`,
    });
  }

  if (techSectorPct > 40) {
    riskAlerts.push({
      id: "tech-sector-overweight",
      severity: techSectorPct >= 60 ? "high" : "warning",
      title: "Technology Sector Overweight",
      description: `Information Technology represents ${techSectorPct.toFixed(1)}% of your look-through exposure (threshold: 40%). A tech sector drawdown will disproportionately impact your portfolio.`,
      metric: `Tech ${techSectorPct.toFixed(1)}%`,
    });
  }

  const estimatedAnnualFee =
    totalDollarValue !== null
      ? totalDollarValue * (effectiveExpenseRatio / 100)
      : null;

  return {
    validItemsCount: consolidatedByTicker.size,
    rawTotal,
    totalDollarValue,
    wasNormalized,
    top10ConcentrationPct,
    effectiveExpenseRatio,
    estimatedAnnualFee,
    overlapLevel,
    overlappingWeightPct,
    overlappingStocksCount,
    maxExposureStock,
    techSectorPct,
    trackedCoveragePct: Math.min(100, trackedCoveragePct),
    underlyingHoldings,
    top15Holdings,
    sectorAllocation,
    riskAlerts,
  };
}
