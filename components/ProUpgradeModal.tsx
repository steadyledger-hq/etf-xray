"use client";

import { useEffect } from "react";
import { Check, ExternalLink, Lock, Sparkles, X } from "lucide-react";

export type ProModalReason = "holdings_limit" | "export" | "upgrade";

interface ProUpgradeModalProps {
  isOpen: boolean;
  reason: ProModalReason;
  onClose: () => void;
}

const PRO_CHECKOUT_URL =
  "https://steadyledgerhq.gumroad.com/l/us-investor-bundle";

const PRO_FEATURES = [
  "Unlimited ETFs & individual stocks per portfolio (Free includes 5)",
  "One-click Branded PDF Tear Sheet & CSV Holdings Export",
  "Deep look-through across 500+ underlying equities per ETF",
  "Side-by-side rebalance simulator & tax-aware overlap trimming",
  "Save and compare multiple retirement & brokerage portfolios",
];

export function ProUpgradeModal({
  isOpen,
  reason,
  onClose,
}: ProUpgradeModalProps) {
  useEffect(() => {
    if (!isOpen) return;
    function handleKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") onClose();
    }
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const heading =
    reason === "holdings_limit"
      ? "Unlock Unlimited Portfolio Holdings"
      : reason === "export"
        ? "Export Institutional-Grade X-Ray Reports"
        : "Upgrade to ETF X-Ray Pro";

  const subheading =
    reason === "holdings_limit"
      ? "The Free plan supports up to 5 holdings. Upgrade to Pro to analyze your entire multi-account portfolio without limits."
      : reason === "export"
        ? "Download clean PDF tear sheets and raw CSV look-through tables for your advisor, spreadsheet, or investment journal."
        : "Get unlimited holdings, PDF/CSV exports, and deeper overlap analytics built for serious US index & dividend investors.";

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-labelledby="pro-modal-title"
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-md overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top Accent Strip */}
        <div className="h-1.5 w-full bg-gradient-to-r from-emerald-500 via-emerald-600 to-teal-600" />

        <button
          type="button"
          onClick={onClose}
          className="absolute top-4 right-4 rounded-lg p-1.5 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700"
          aria-label="Close upgrade modal"
        >
          <X className="h-4 w-4" />
        </button>

        <div className="p-6">
          <div className="inline-flex items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-700">
            {reason === "holdings_limit" ? (
              <Lock className="h-3.5 w-3.5" />
            ) : (
              <Sparkles className="h-3.5 w-3.5" />
            )}
            <span>ETF X-Ray Pro · SteadyLedger</span>
          </div>

          <h2
            id="pro-modal-title"
            className="mt-3 text-xl font-semibold tracking-tight text-slate-900"
          >
            {heading}
          </h2>
          <p className="mt-1.5 text-sm leading-relaxed text-slate-600">
            {subheading}
          </p>

          {/* Price Box */}
          <div className="mt-5 flex items-baseline justify-between rounded-xl border border-slate-200 bg-slate-50/70 px-4 py-3.5">
            <div>
              <div className="flex items-baseline gap-1">
                <span className="text-3xl font-bold tracking-tight tabular-nums text-slate-900">
                  $9
                </span>
                <span className="text-sm font-medium text-slate-500">/mo</span>
              </div>
              <p className="text-xs text-slate-500">
                Cancel anytime · 7-day money-back guarantee
              </p>
            </div>
            <span className="rounded-full bg-emerald-100 px-2.5 py-1 text-xs font-semibold text-emerald-800">
              Early Access
            </span>
          </div>

          {/* Features */}
          <ul className="mt-5 space-y-2.5">
            {PRO_FEATURES.map((feature) => (
              <li key={feature} className="flex items-start gap-2.5 text-sm">
                <span className="mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded-full bg-emerald-100 text-emerald-700">
                  <Check className="h-3 w-3" strokeWidth={3} />
                </span>
                <span className="text-slate-700">{feature}</span>
              </li>
            ))}
          </ul>

          {/* Actions */}
          <div className="mt-6 flex flex-col gap-2.5">
            <a
              href={PRO_CHECKOUT_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-600 px-4 py-3 text-sm font-semibold text-white shadow-xs transition hover:bg-emerald-700"
            >
              <span>Upgrade to Pro — $9/mo</span>
              <ExternalLink className="h-4 w-4" />
            </a>
            <button
              type="button"
              onClick={onClose}
              className="w-full rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-medium text-slate-600 transition hover:bg-slate-50 hover:text-slate-900"
            >
              Continue with Free Plan (5 holdings)
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
