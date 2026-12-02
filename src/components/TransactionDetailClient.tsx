"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { formatCurrency } from "@/lib/domain/analytics";
import { CATEGORY_LABELS, type Transaction } from "@/lib/domain/types";
import { TransactionForm } from "./TransactionForm";

interface TransactionDetailClientProps {
  transaction: Transaction;
}

export function TransactionDetailClient({ transaction }: TransactionDetailClientProps) {
  const router = useRouter();
  const [deleting, setDeleting] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);

  async function handleDelete() {
    setDeleting(true);
    try {
      const response = await fetch(`/api/transactions/${transaction.id}`, {
        method: "DELETE",
      });
      if (response.ok) {
        const month = transaction.date.slice(0, 7);
        router.push(`/?month=${month}`);
        router.refresh();
      }
    } finally {
      setDeleting(false);
    }
  }

  return (
    <main className="mx-auto flex max-w-2xl flex-col gap-6 px-4 py-8 sm:px-6">
      <div className="flex items-center justify-between gap-4">
        <Link
          href={`/?month=${transaction.date.slice(0, 7)}`}
          className="text-sm font-medium text-sky-400 transition hover:text-sky-300"
        >
          ← Back to Dashboard
        </Link>
        <span className="font-mono text-xs text-slate-500">{transaction.id}</span>
      </div>

      <section className="rounded-xl border border-slate-800 bg-slate-900/70 p-6">
        <div className="mb-6 flex flex-wrap items-start justify-between gap-4 border-b border-slate-800 pb-4">
          <div>
            <span className="inline-flex rounded-full border border-slate-700 bg-slate-800 px-2.5 py-0.5 text-xs text-slate-300">
              {CATEGORY_LABELS[transaction.category]}
            </span>
            <h1 className="mt-2 text-2xl font-bold text-slate-100">{transaction.title}</h1>
          </div>
          <p
            className={`text-2xl font-bold tabular-nums ${
              transaction.type === "income" ? "text-emerald-400" : "text-slate-100"
            }`}
          >
            {transaction.type === "income" ? "+" : "-"}
            {formatCurrency(transaction.amountCents)}
          </p>
        </div>

        <TransactionForm
          mode="edit"
          initial={transaction}
          onSuccess={(updated) => {
            const month = updated.date.slice(0, 7);
            router.push(`/?month=${month}`);
            router.refresh();
          }}
        />
      </section>

      <section className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-rose-500/20 bg-rose-950/15 p-4">
        <div>
          <p className="text-sm font-medium text-rose-200">Delete Transaction</p>
          <p className="text-xs text-slate-400">This action permanently removes the entry.</p>
        </div>
        {confirmDelete ? (
          <div className="flex items-center gap-2">
            <button
              type="button"
              disabled={deleting}
              onClick={handleDelete}
              className="rounded-lg bg-rose-500 px-3.5 py-2 text-xs font-semibold text-white transition hover:bg-rose-400 disabled:opacity-60"
            >
              {deleting ? "Deleting..." : "Confirm Delete"}
            </button>
            <button
              type="button"
              onClick={() => setConfirmDelete(false)}
              className="rounded-lg border border-slate-700 px-3 py-2 text-xs text-slate-300 hover:bg-slate-800"
            >
              Cancel
            </button>
          </div>
        ) : (
          <button
            type="button"
            onClick={() => setConfirmDelete(true)}
            className="rounded-lg border border-rose-500/40 px-3.5 py-2 text-xs font-semibold text-rose-300 transition hover:bg-rose-500/10"
          >
            Delete
          </button>
        )}
      </section>
    </main>
  );
}
