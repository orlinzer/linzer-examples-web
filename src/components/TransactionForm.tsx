"use client";

import { useState, type FormEvent } from "react";
import { formatCentsForInput } from "@/lib/domain/analytics";
import { parseAmountToCents } from "@/lib/domain/schemas";
import {
  CATEGORIES,
  CATEGORY_LABELS,
  TRANSACTION_TYPES,
  type Category,
  type Transaction,
  type TransactionType,
} from "@/lib/domain/types";

interface TransactionFormProps {
  mode: "create" | "edit";
  initial?: Transaction;
  defaultDate?: string;
  onSuccess: (transaction: Transaction) => void;
  onCancel?: () => void;
}

export function TransactionForm({
  mode,
  initial,
  defaultDate = "2026-12-02",
  onSuccess,
  onCancel,
}: TransactionFormProps) {
  const [title, setTitle] = useState(initial?.title ?? "");
  const [amountInput, setAmountInput] = useState(
    initial ? formatCentsForInput(initial.amountCents) : ""
  );
  const [type, setType] = useState<TransactionType>(initial?.type ?? "expense");
  const [category, setCategory] = useState<Category>(initial?.category ?? "groceries");
  const [date, setDate] = useState(initial?.date ?? defaultDate);
  const [notes, setNotes] = useState(initial?.notes ?? "");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  function handleTypeChange(nextType: TransactionType) {
    setType(nextType);
    if (mode === "create") {
      if (nextType === "income" && category !== "salary" && category !== "freelance") {
        setCategory("salary");
      } else if (nextType === "expense" && (category === "salary" || category === "freelance")) {
        setCategory("groceries");
      }
    }
  }

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    setError(null);

    const trimmedTitle = title.trim();
    if (!trimmedTitle) {
      setError("Title is required.");
      return;
    }

    const amountCents = parseAmountToCents(amountInput);
    if (amountCents === null) {
      setError("Enter a valid positive amount (e.g., 42.50).");
      return;
    }

    const payload = {
      title: trimmedTitle,
      amountCents,
      type,
      category,
      date,
      notes: notes.trim(),
    };

    setSubmitting(true);
    try {
      const endpoint =
        mode === "create" ? "/api/transactions" : `/api/transactions/${initial?.id ?? ""}`;
      const method = mode === "create" ? "POST" : "PATCH";

      const response = await fetch(endpoint, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const data = (await response.json()) as {
        transaction?: Transaction;
        error?: string;
        details?: Record<string, string[]>;
      };

      if (!response.ok || !data.transaction) {
        const firstDetail = data.details ? Object.values(data.details).flat()[0] : undefined;
        setError(firstDetail ?? data.error ?? "Failed to save transaction.");
        return;
      }

      onSuccess(data.transaction);
    } catch {
      setError("Network error while saving transaction.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="sm:col-span-2">
          <label htmlFor="tx-title" className="block text-xs font-medium text-slate-300">
            Title
          </label>
          <input
            id="tx-title"
            type="text"
            required
            maxLength={120}
            value={title}
            onChange={(event) => setTitle(event.target.value)}
            placeholder="e.g. Supermarket Groceries"
            className="mt-1 w-full rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 text-sm text-slate-100 placeholder:text-slate-500 focus:border-sky-500 focus:outline-none"
          />
        </div>

        <div>
          <label htmlFor="tx-type" className="block text-xs font-medium text-slate-300">
            Type
          </label>
          <select
            id="tx-type"
            value={type}
            onChange={(event) => handleTypeChange(event.target.value as TransactionType)}
            className="mt-1 w-full rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 text-sm text-slate-100 focus:border-sky-500 focus:outline-none"
          >
            {TRANSACTION_TYPES.map((item) => (
              <option key={item} value={item}>
                {item === "expense" ? "Expense" : "Income"}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label htmlFor="tx-amount" className="block text-xs font-medium text-slate-300">
            Amount (EUR)
          </label>
          <input
            id="tx-amount"
            type="text"
            inputMode="decimal"
            required
            value={amountInput}
            onChange={(event) => setAmountInput(event.target.value)}
            placeholder="42.50"
            className="mt-1 w-full rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 text-sm text-slate-100 placeholder:text-slate-500 focus:border-sky-500 focus:outline-none"
          />
        </div>

        <div>
          <label htmlFor="tx-category" className="block text-xs font-medium text-slate-300">
            Category
          </label>
          <select
            id="tx-category"
            value={category}
            onChange={(event) => setCategory(event.target.value as Category)}
            className="mt-1 w-full rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 text-sm text-slate-100 focus:border-sky-500 focus:outline-none"
          >
            {CATEGORIES.map((item) => (
              <option key={item} value={item}>
                {CATEGORY_LABELS[item]}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label htmlFor="tx-date" className="block text-xs font-medium text-slate-300">
            Date
          </label>
          <input
            id="tx-date"
            type="date"
            required
            value={date}
            onChange={(event) => setDate(event.target.value)}
            className="mt-1 w-full rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 text-sm text-slate-100 focus:border-sky-500 focus:outline-none"
          />
        </div>

        <div className="sm:col-span-2">
          <label htmlFor="tx-notes" className="block text-xs font-medium text-slate-300">
            Notes (optional)
          </label>
          <textarea
            id="tx-notes"
            rows={3}
            maxLength={500}
            value={notes}
            onChange={(event) => setNotes(event.target.value)}
            placeholder="Add context, receipt details, or merchant notes..."
            className="mt-1 w-full rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 text-sm text-slate-100 placeholder:text-slate-500 focus:border-sky-500 focus:outline-none"
          />
        </div>
      </div>

      {error && (
        <p
          role="alert"
          className="rounded-lg border border-rose-500/30 bg-rose-500/10 px-3 py-2 text-xs text-rose-300"
        >
          {error}
        </p>
      )}

      <div className="flex flex-wrap items-center justify-end gap-3 pt-1">
        {onCancel && (
          <button
            type="button"
            onClick={onCancel}
            className="rounded-lg border border-slate-700 px-4 py-2 text-sm font-medium text-slate-200 transition hover:bg-slate-800"
          >
            Cancel
          </button>
        )}
        <button
          type="submit"
          disabled={submitting}
          className="rounded-lg bg-sky-500 px-4 py-2 text-sm font-semibold text-slate-950 transition hover:bg-sky-400 disabled:opacity-60"
        >
          {submitting ? "Saving..." : mode === "create" ? "Add Transaction" : "Save Changes"}
        </button>
      </div>
    </form>
  );
}
