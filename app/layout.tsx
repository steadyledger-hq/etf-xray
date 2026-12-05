import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "ETF X-Ray by SteadyLedger — See What You Really Own",
  description:
    "Look through your US ETFs and individual stocks to uncover hidden holding overlap, true underlying exposure, sector concentration, and weighted expense ratios.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="min-h-screen bg-white font-sans text-slate-900 selection:bg-emerald-100 selection:text-emerald-900">
        {children}
      </body>
    </html>
  );
}
