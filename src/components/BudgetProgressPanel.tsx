"use client";

import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { formatCentsForInput, formatCurrency } from "@/lib/domain/analytics";
import { parseAmountToCents } from "@/lib/domain/schemas";
import {
  BUDGET_CATEGORIES,
  CATEGORY_LABELS,
  type BudgetCategory,
  type BudgetProgress,
  type CategoryBudget,
} from "@/lib/domain/types";

interface BudgetProgressPanelProps {
  progress: BudgetProgress[];
  budgets: CategoryBudget[];
  monthLabel: string;
}

const STATUS_BADGES = {
  ok: "bg-emerald-500/15 text-emerald-300 ring-emerald-500/30",
  warning: "bg-amber-500/15 text-amber-300 ring-amber-500/30",
  over: "bg-rose-500/15 text-rose-300 ring-rose-500/30",
} as const;

const STATUS_LABELS = {
  ok: "On track",
  warning: "Near limit",
  over: "Over budget",
} as const;

const BAR_COLORS = {
  ok: "bg-emerald-500",
  warning: "bg-amber-400",
  over: "bg-rose-500",
} as const;

export function BudgetProgressPanel({ progress, budgets, monthLabel }: BudgetProgressPanelProps) {
  const router = useRouter();
  const [editing, setEditing] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState<BudgetCategory>("groceries");
  const [limitInput, setLimitInput] = useState(() => {
    const existing = budgets.find((item) => item.category === "groceries");
    return existing ? formatCentsForInput(existing.monthlyLimitCents) : "300.00";
  });
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  function handleCategoryChange(category: BudgetCategory) {
    setSelectedCategory(category);
    const existing = budgets.find((item) => item.category === category);
    setLimitInput(existing ? formatCentsForInput(existing.monthlyLimitCents) : "0.00");
    setError(null);
  }

  async function handleBudgetSubmit(event: FormEvent) {
    event.preventDefault();
    setError(null);

    const normalized = limitInput.trim().replace(",", ".");
    let limitCents: number | null;
    if (normalized === "0" || normalized === "0.00") {
      limitCents = 0;
    } else {
      limitCents = parseAmountToCents(normalized);
    }

    if (limitCents === null) {
      setError("Enter a valid non-negative EUR amount (up to 2 decimal places).");
      return;
    }

    setSaving(true);
    try {
      const response = await fetch("/api/budgets", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          category: selectedCategory,
          monthlyLimitCents: limitCents,
        }),
      });
      if (!response.ok) {
        const data = (await response.json()) as { error?: string };
        setError(data.error ?? "Failed to save budget.");
        return;
      }
      setEditing(false);
      router.refresh();
    } catch {
      setError("Network error while saving budget.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <section className="rounded-xl border border-slate-800 bg-slate-900/70 p-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-base font-semibold text-slate-100">Monthly Budgets</h2>
          <p className="text-xs text-slate-400">
            Category spending vs. monthly limits ({monthLabel})
          </p>
        </div>
        <button
          type="button"
          onClick={() => {
            setEditing((value) => !value);
            setError(null);
          }}
          className="rounded-lg border border-slate-700 px-3 py-1.5 text-xs font-medium text-slate-200 transition hover:bg-slate-800"
        >
          {editing ? "Close Editor" : "Edit Budgets"}
        </button>
      </div>

      {editing && (
        <form
          onSubmit={handleBudgetSubmit}
          className="mt-4 rounded-lg border border-slate-800 bg-slate-950/70 p-4"
        >
          <div className="grid gap-3 sm:grid-cols-3">
            <div>
              <label htmlFor="budget-category" className="block text-xs font-medium text-slate-300">
                Category
              </label>
              <select
                id="budget-category"
                value={selectedCategory}
                onChange={(event) => handleCategoryChange(event.target.value as BudgetCategory)}
                className="mt-1 w-full rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 text-sm text-slate-100 focus:border-sky-500 focus:outline-none"
              >
                {BUDGET_CATEGORIES.map((category) => (
                  <option key={category} value={category}>
                    {CATEGORY_LABELS[category]}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="budget-limit" className="block text-xs font-medium text-slate-300">
                Monthly Limit (EUR)
              </label>
              <input
                id="budget-limit"
                type="text"
                inputMode="decimal"
                value={limitInput}
                onChange={(event) => setLimitInput(event.target.value)}
                placeholder="450.00"
                className="mt-1 w-full rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 text-sm text-slate-100 focus:border-sky-500 focus:outline-none"
              />
            </div>

            <div className="flex items-end">
              <button
                type="submit"
                disabled={saving}
                className="w-full rounded-lg bg-sky-500 px-4 py-2 text-sm font-semibold text-slate-950 transition hover:bg-sky-400 disabled:opacity-60"
              >
                {saving ? "Saving..." : "Save Limit"}
              </button>
            </div>
          </div>
          <p className="mt-2 text-xs text-slate-500">Set limit to 0 to hide a category budget.</p>
          {error && <p className="mt-2 text-xs text-rose-400">{error}</p>}
        </form>
      )}

      {progress.length === 0 ? (
        <p className="mt-4 text-sm text-slate-400">
          No active category budgets configured yet. Click &ldquo;Edit Budgets&rdquo; to set one.
        </p>
      ) : (
        <div className="mt-4 grid gap-3 sm:grid-cols-2">
          {progress.map((item) => {
            const clampedWidth = Math.min(100, Math.max(0, item.percentUsed));
            return (
              <div
                key={item.category}
                className="rounded-lg border border-slate-800/80 bg-slate-950/60 p-3.5"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-sm font-medium text-slate-100">{item.label}</span>
                  <span
                    className={`inline-flex rounded-full px-2 py-0.5 text-[11px] font-medium ring-1 ${STATUS_BADGES[item.status]}`}
                  >
                    {STATUS_LABELS[item.status]} · {item.percentUsed}%
                  </span>
                </div>

                <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-slate-800">
                  <div
                    className={`h-full rounded-full transition-all ${BAR_COLORS[item.status]}`}
                    style={{ width: `${clampedWidth}%` }}
                  />
                </div>

                <div className="mt-2 flex items-center justify-between text-xs text-slate-400">
                  <span className="tabular-nums">
                    {formatCurrency(item.spentCents)} / {formatCurrency(item.limitCents)}
                  </span>
                  <span
                    className={`tabular-nums ${
                      item.remainingCents < 0 ? "text-rose-400" : "text-slate-400"
                    }`}
                  >
                    {item.remainingCents >= 0
                      ? `${formatCurrency(item.remainingCents)} left`
                      : `${formatCurrency(Math.abs(item.remainingCents))} over`}
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
}
