import { formatCurrency } from "@/lib/domain/analytics";
import type { MonthlySummary } from "@/lib/domain/types";

interface SummaryCardsProps {
  summary: MonthlySummary;
}

export function SummaryCards({ summary }: SummaryCardsProps) {
  const netPositive = summary.netCents >= 0;

  return (
    <section aria-label="Monthly summary" className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
      <div className="rounded-xl border border-slate-800 bg-slate-900/70 p-5">
        <p className="text-xs font-medium uppercase tracking-wider text-slate-400">Total Income</p>
        <p className="mt-2 text-2xl font-bold tabular-nums text-emerald-400">
          {formatCurrency(summary.incomeCents)}
        </p>
        <p className="mt-1 text-xs text-slate-500">Inflows for {summary.month}</p>
      </div>

      <div className="rounded-xl border border-slate-800 bg-slate-900/70 p-5">
        <p className="text-xs font-medium uppercase tracking-wider text-slate-400">
          Total Expenses
        </p>
        <p className="mt-2 text-2xl font-bold tabular-nums text-rose-400">
          {formatCurrency(summary.expenseCents)}
        </p>
        <p className="mt-1 text-xs text-slate-500">
          {summary.transactionCount} total entries this month
        </p>
      </div>

      <div className="rounded-xl border border-slate-800 bg-slate-900/70 p-5">
        <p className="text-xs font-medium uppercase tracking-wider text-slate-400">Net Balance</p>
        <p
          className={`mt-2 text-2xl font-bold tabular-nums ${
            netPositive ? "text-sky-400" : "text-rose-400"
          }`}
        >
          {netPositive ? "+" : ""}
          {formatCurrency(summary.netCents)}
        </p>
        <p className="mt-1 text-xs text-slate-500">
          {netPositive ? "Positive monthly cash flow" : "Spending exceeds income"}
        </p>
      </div>

      <div className="rounded-xl border border-slate-800 bg-slate-900/70 p-5">
        <p className="text-xs font-medium uppercase tracking-wider text-slate-400">Savings Rate</p>
        <p className="mt-2 text-2xl font-bold tabular-nums text-slate-100">
          {summary.savingsRatePercent !== null ? `${summary.savingsRatePercent}%` : "—"}
        </p>
        <p className="mt-1 text-xs text-slate-500">
          {summary.savingsRatePercent !== null
            ? "Share of monthly income saved"
            : "Add income to calculate"}
        </p>
      </div>
    </section>
  );
}
