"use client";

import { ArrowUpRight, FileSpreadsheet } from "lucide-react";

const BUNDLE_URL = "https://steadyledgerhq.gumroad.com/l/us-investor-bundle";

export function FooterCta() {
  return (
    <footer className="mt-16 border-t border-slate-200 bg-slate-50/50">
      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        {/* Lightweight Lead-Gen Promo Bar */}
        <div className="flex flex-col items-start justify-between gap-4 rounded-2xl border border-emerald-200/80 bg-white p-5 shadow-xs sm:flex-row sm:items-center">
          <div className="flex items-start gap-3.5">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600">
              <FileSpreadsheet className="h-5 w-5" />
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-sm font-semibold text-slate-900">
                  The Complete US Investor Bundle
                </span>
                <span className="rounded-full bg-emerald-50 px-2 py-0.5 text-[11px] font-medium text-emerald-700">
                  Google Sheets Suite
                </span>
              </div>
              <p className="mt-0.5 text-xs leading-relaxed text-slate-600 sm:text-sm">
                Track dividends, DRIP projections, cost basis, and net worth in
                automated Google Sheets — built by SteadyLedger for US retail
                investors.
              </p>
            </div>
          </div>

          <a
            href={BUNDLE_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex shrink-0 items-center gap-1.5 rounded-xl bg-slate-900 px-4 py-2.5 text-xs font-semibold text-white transition hover:bg-slate-800 sm:text-sm"
          >
            <span>Explore the Bundle</span>
            <ArrowUpRight className="h-4 w-4 text-emerald-400" />
          </a>
        </div>

        {/* Minimal Footer Disclaimer */}
        <div className="mt-6 flex flex-col items-center justify-between gap-2 text-xs text-slate-500 sm:flex-row">
          <p>
            © {new Date().getFullYear()} SteadyLedger · ETF X-Ray. Pure
            client-side analysis — your portfolio never leaves your browser.
          </p>
          <p className="text-center sm:text-right">
            Educational use only. Holdings &amp; sector weights are approximate
            snapshots, not financial advice.
          </p>
        </div>
      </div>
    </footer>
  );
}
