"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { formatCurrency, formatMonthLabel } from "@/lib/domain/analytics";
import {
  CATEGORIES,
  CATEGORY_LABELS,
  type BudgetProgress,
  type Category,
  type CategoryBudget,
  type MonthlySummary,
  type Transaction,
  type TransactionType,
} from "@/lib/domain/types";
import { BudgetProgressPanel } from "./BudgetProgressPanel";
import { SummaryCards } from "./SummaryCards";
import { TransactionForm } from "./TransactionForm";

interface DashboardClientProps {
  selectedMonth: string;
  availableMonths: string[];
  selectedType: "all" | TransactionType;
  selectedCategory: "all" | Category;
  searchQuery: string;
  summary: MonthlySummary;
  budgetProgress: BudgetProgress[];
  budgets: CategoryBudget[];
  transactions: Transaction[];
}

export function DashboardClient({
  selectedMonth,
  availableMonths,
  selectedType,
  selectedCategory,
  searchQuery,
  summary,
  budgetProgress,
  budgets,
  transactions,
}: DashboardClientProps) {
  const router = useRouter();
  const [showAddForm, setShowAddForm] = useState(false);
  const [queryInput, setQueryInput] = useState(searchQuery);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [resetting, setResetting] = useState(false);

  function buildUrl(overrides: {
    month?: string;
    type?: "all" | TransactionType;
    category?: "all" | Category;
    q?: string;
  }): string {
    const params = new URLSearchParams();
    const nextMonth = overrides.month ?? selectedMonth;
    const nextType = overrides.type ?? selectedType;
    const nextCategory = overrides.category ?? selectedCategory;
    const nextQuery = overrides.q !== undefined ? overrides.q : searchQuery;

    params.set("month", nextMonth);
    if (nextType !== "all") {
      params.set("type", nextType);
    }
    if (nextCategory !== "all") {
      params.set("category", nextCategory);
    }
    if (nextQuery.trim().length > 0) {
      params.set("q", nextQuery.trim());
    }
    return `/?${params.toString()}`;
  }

  function handleSearchSubmit(event: FormEvent) {
    event.preventDefault();
    router.push(buildUrl({ q: queryInput }));
  }

  async function handleDelete(id: string) {
    setDeletingId(id);
    try {
      const response = await fetch(`/api/transactions/${id}`, { method: "DELETE" });
      if (response.ok) {
        setConfirmDeleteId(null);
        router.refresh();
      }
    } finally {
      setDeletingId(null);
    }
  }

  async function handleResetDemo() {
    setResetting(true);
    try {
      const response = await fetch("/api/reset", { method: "POST" });
      if (response.ok) {
        setQueryInput("");
        router.push("/");
        router.refresh();
      }
    } finally {
      setResetting(false);
    }
  }

  const exportParams = new URLSearchParams({ month: selectedMonth });
  if (selectedType !== "all") {
    exportParams.set("type", selectedType);
  }
  if (selectedCategory !== "all") {
    exportParams.set("category", selectedCategory);
  }
  if (searchQuery.trim().length > 0) {
    exportParams.set("q", searchQuery.trim());
  }

  const monthLabel = formatMonthLabel(selectedMonth);

  return (
    <main className="mx-auto flex max-w-6xl flex-col gap-6 px-4 py-8 sm:px-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-100 sm:text-3xl">
            {monthLabel} Overview
          </h1>
          <p className="mt-1 text-sm text-slate-400">
            Track monthly cash flow, monitor category budgets, and export filtered CSV statements.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <label htmlFor="month-selector" className="sr-only">
            Select month
          </label>
          <select
            id="month-selector"
            value={selectedMonth}
            onChange={(event) => router.push(buildUrl({ month: event.target.value }))}
            className="rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 text-sm text-slate-100 focus:border-sky-500 focus:outline-none"
          >
            {availableMonths.map((month) => (
              <option key={month} value={month}>
                {formatMonthLabel(month)}
              </option>
            ))}
          </select>

          <a
            href={`/api/transactions/export?${exportParams.toString()}`}
            className="rounded-lg border border-slate-700 px-3.5 py-2 text-sm font-medium text-slate-200 transition hover:bg-slate-800"
          >
            Export CSV
          </a>

          <button
            type="button"
            onClick={() => setShowAddForm((value) => !value)}
            className="rounded-lg bg-sky-500 px-4 py-2 text-sm font-semibold text-slate-950 transition hover:bg-sky-400"
          >
            {showAddForm ? "Close Form" : "+ Add Transaction"}
          </button>
        </div>
      </div>

      {showAddForm && (
        <section className="rounded-xl border border-sky-500/30 bg-slate-900/90 p-5">
          <h2 className="mb-4 text-base font-semibold text-slate-100">New Transaction</h2>
          <TransactionForm
            mode="create"
            defaultDate={`${selectedMonth}-02`}
            onCancel={() => setShowAddForm(false)}
            onSuccess={(created) => {
              setShowAddForm(false);
              const createdMonth = created.date.slice(0, 7);
              router.push(buildUrl({ month: createdMonth }));
              router.refresh();
            }}
          />
        </section>
      )}

      <SummaryCards summary={summary} />

      <BudgetProgressPanel progress={budgetProgress} budgets={budgets} monthLabel={monthLabel} />

      <section className="rounded-xl border border-slate-800 bg-slate-900/70 p-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-base font-semibold text-slate-100">Transactions</h2>
            <p className="text-xs text-slate-400">
              Showing {transactions.length} {transactions.length === 1 ? "entry" : "entries"} for{" "}
              {monthLabel}
            </p>
          </div>

          <button
            type="button"
            disabled={resetting}
            onClick={handleResetDemo}
            className="text-xs font-medium text-slate-400 underline-offset-4 transition hover:text-slate-200 hover:underline disabled:opacity-50"
          >
            {resetting ? "Resetting..." : "Reset Demo Data"}
          </button>
        </div>

        <div className="mt-4 grid gap-3 md:grid-cols-4">
          <form onSubmit={handleSearchSubmit} className="flex gap-2 md:col-span-2">
            <label htmlFor="search-transactions" className="sr-only">
              Search transactions
            </label>
            <input
              id="search-transactions"
              type="search"
              value={queryInput}
              onChange={(event) => setQueryInput(event.target.value)}
              placeholder="Search title, notes, or category..."
              className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-slate-100 placeholder:text-slate-500 focus:border-sky-500 focus:outline-none"
            />
            <button
              type="submit"
              className="rounded-lg border border-slate-700 px-3.5 py-2 text-sm font-medium text-slate-200 transition hover:bg-slate-800"
            >
              Search
            </button>
          </form>

          <div>
            <label htmlFor="filter-type" className="sr-only">
              Filter by type
            </label>
            <select
              id="filter-type"
              value={selectedType}
              onChange={(event) =>
                router.push(buildUrl({ type: event.target.value as "all" | TransactionType }))
              }
              className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-slate-100 focus:border-sky-500 focus:outline-none"
            >
              <option value="all">All Types</option>
              <option value="expense">Expenses Only</option>
              <option value="income">Income Only</option>
            </select>
          </div>

          <div>
            <label htmlFor="filter-category" className="sr-only">
              Filter by category
            </label>
            <select
              id="filter-category"
              value={selectedCategory}
              onChange={(event) =>
                router.push(buildUrl({ category: event.target.value as "all" | Category }))
              }
              className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-slate-100 focus:border-sky-500 focus:outline-none"
            >
              <option value="all">All Categories</option>
              {CATEGORIES.map((category) => (
                <option key={category} value={category}>
                  {CATEGORY_LABELS[category]}
                </option>
              ))}
            </select>
          </div>
        </div>

        {(selectedType !== "all" || selectedCategory !== "all" || searchQuery.length > 0) && (
          <div className="mt-3 flex items-center gap-2 text-xs text-slate-400">
            <span>Active filters applied.</span>
            <button
              type="button"
              onClick={() => {
                setQueryInput("");
                router.push(buildUrl({ type: "all", category: "all", q: "" }));
              }}
              className="font-medium text-sky-400 hover:text-sky-300"
            >
              Clear filters
            </button>
          </div>
        )}

        {transactions.length === 0 ? (
          <div className="mt-6 rounded-lg border border-dashed border-slate-800 px-6 py-10 text-center">
            <p className="text-sm font-medium text-slate-300">No matching transactions found</p>
            <p className="mt-1 text-xs text-slate-500">
              Try adjusting your filters or add a new transaction for {monthLabel}.
            </p>
          </div>
        ) : (
          <div className="mt-4 overflow-x-auto">
            <table className="w-full min-w-[640px] border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-slate-800 text-xs uppercase tracking-wider text-slate-400">
                  <th className="py-3 pr-4 font-medium">Date</th>
                  <th className="py-3 pr-4 font-medium">Description</th>
                  <th className="py-3 pr-4 font-medium">Category</th>
                  <th className="py-3 pr-4 text-right font-medium">Amount</th>
                  <th className="py-3 text-right font-medium">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/70">
                {transactions.map((tx) => {
                  const isIncome = tx.type === "income";
                  const confirming = confirmDeleteId === tx.id;
                  return (
                    <tr key={tx.id} className="transition hover:bg-slate-800/30">
                      <td className="whitespace-nowrap py-3.5 pr-4 font-mono text-xs text-slate-400">
                        {tx.date}
                      </td>
                      <td className="py-3.5 pr-4">
                        <Link
                          href={`/transactions/${tx.id}`}
                          className="font-medium text-slate-100 transition hover:text-sky-400"
                        >
                          {tx.title}
                        </Link>
                        {tx.notes && (
                          <p className="mt-0.5 line-clamp-1 text-xs text-slate-500">{tx.notes}</p>
                        )}
                      </td>
                      <td className="whitespace-nowrap py-3.5 pr-4">
                        <span className="inline-flex rounded-full border border-slate-700 bg-slate-800/80 px-2.5 py-0.5 text-xs text-slate-300">
                          {CATEGORY_LABELS[tx.category]}
                        </span>
                      </td>
                      <td
                        className={`whitespace-nowrap py-3.5 pr-4 text-right font-semibold tabular-nums ${
                          isIncome ? "text-emerald-400" : "text-slate-100"
                        }`}
                      >
                        {isIncome ? "+" : "-"}
                        {formatCurrency(tx.amountCents)}
                      </td>
                      <td className="whitespace-nowrap py-3.5 text-right text-xs">
                        {confirming ? (
                          <span className="inline-flex items-center gap-2">
                            <button
                              type="button"
                              disabled={deletingId === tx.id}
                              onClick={() => handleDelete(tx.id)}
                              className="rounded bg-rose-500 px-2 py-1 font-medium text-white hover:bg-rose-400 disabled:opacity-60"
                            >
                              {deletingId === tx.id ? "..." : "Confirm"}
                            </button>
                            <button
                              type="button"
                              onClick={() => setConfirmDeleteId(null)}
                              className="text-slate-400 hover:text-slate-200"
                            >
                              Cancel
                            </button>
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-3">
                            <Link
                              href={`/transactions/${tx.id}`}
                              className="font-medium text-sky-400 hover:text-sky-300"
                            >
                              Edit
                            </Link>
                            <button
                              type="button"
                              onClick={() => setConfirmDeleteId(tx.id)}
                              className="font-medium text-slate-400 hover:text-rose-400"
                            >
                              Delete
                            </button>
                          </span>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </main>
  );
}
