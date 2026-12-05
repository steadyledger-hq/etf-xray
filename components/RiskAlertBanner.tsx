"use client";

import { AlertTriangle, CheckCircle2, ShieldAlert } from "lucide-react";
import { RiskAlert } from "@/lib/xrayEngine";

interface RiskAlertBannerProps {
  alerts: RiskAlert[];
  hasHoldings: boolean;
}

export function RiskAlertBanner({ alerts, hasHoldings }: RiskAlertBannerProps) {
  if (!hasHoldings) return null;

  if (alerts.length === 0) {
    return (
      <div className="flex items-center gap-3 rounded-2xl border border-emerald-200/80 bg-emerald-50/60 px-4 py-3 text-sm text-emerald-900">
        <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" />
        <p>
          <span className="font-semibold">Balanced Concentration Profile:</span>{" "}
          No single underlying stock exceeds 10% and Technology sector exposure
          stays at or below 40%.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {alerts.map((alert) => {
        const isHigh = alert.severity === "high";
        return (
          <div
            key={alert.id}
            role="alert"
            className={`flex flex-col gap-2 rounded-2xl border px-5 py-4 sm:flex-row sm:items-start sm:justify-between ${
              isHigh
                ? "border-rose-200 bg-rose-50/80 text-rose-950"
                : "border-amber-200 bg-amber-50/80 text-amber-950"
            }`}
          >
            <div className="flex items-start gap-3">
              <div
                className={`mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg ${
                  isHigh
                    ? "bg-rose-100 text-rose-600"
                    : "bg-amber-100 text-amber-700"
                }`}
              >
                {isHigh ? (
                  <ShieldAlert className="h-4 w-4" />
                ) : (
                  <AlertTriangle className="h-4 w-4" />
                )}
              </div>
              <div>
                <h3 className="text-sm font-semibold">{alert.title}</h3>
                <p
                  className={`mt-0.5 text-xs leading-relaxed sm:text-sm ${
                    isHigh ? "text-rose-800" : "text-amber-900/90"
                  }`}
                >
                  {alert.description}
                </p>
              </div>
            </div>

            <span
              className={`shrink-0 self-start rounded-full border px-3 py-1 font-mono text-xs font-semibold tabular-nums ${
                isHigh
                  ? "border-rose-300 bg-white/90 text-rose-700"
                  : "border-amber-300 bg-white/90 text-amber-800"
              }`}
            >
              {alert.metric}
            </span>
          </div>
        );
      })}
    </div>
  );
}
