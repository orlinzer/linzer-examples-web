import type { Metadata } from "next";
import Link from "next/link";
import type { ReactNode } from "react";
import "./globals.css";

export const metadata: Metadata = {
  title: "Personal Expense & Budget Tracker | linzer-examples-web",
  description:
    "Track monthly income, expenses, and category budgets with URL-synced filters and CSV export.",
};

export default function RootLayout({ children }: Readonly<{ children: ReactNode }>) {
  return (
    <html lang="en">
      <body className="min-h-screen bg-slate-950 text-slate-100 antialiased">
        <header className="sticky top-0 z-20 border-b border-slate-800/80 bg-slate-950/90 backdrop-blur">
          <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3.5 sm:px-6">
            <Link href="/" className="flex items-center gap-2.5">
              <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-sky-500/15 text-sm font-bold text-sky-400 ring-1 ring-sky-500/30">
                €
              </span>
              <div>
                <p className="text-sm font-semibold tracking-tight text-slate-100">
                  Expense &amp; Budget Tracker
                </p>
                <p className="text-xs text-slate-400">Next.js App Router · TypeScript · Tailwind</p>
              </div>
            </Link>
            <nav className="flex items-center gap-4 text-xs text-slate-400">
              <Link href="/" className="transition hover:text-slate-100">
                Dashboard
              </Link>
              <a
                href="/api/health"
                target="_blank"
                rel="noreferrer"
                className="transition hover:text-slate-100"
              >
                API Health
              </a>
            </nav>
          </div>
        </header>
        {children}
      </body>
    </html>
  );
}
