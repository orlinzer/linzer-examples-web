import { describe, expect, it } from "vitest";
import {
  computeBudgetProgress,
  computeMonthlySummary,
  exportTransactionsToCsv,
  filterTransactions,
  formatCurrency,
} from "./analytics";
import type { CategoryBudget, Transaction } from "./types";

const SAMPLE_TRANSACTIONS: Transaction[] = [
  {
    id: "1",
    title: "Salary",
    amountCents: 400_000,
    type: "income",
    category: "salary",
    date: "2026-12-01",
    notes: "Monthly payroll",
    createdAt: "2026-12-01T08:00:00.000Z",
    updatedAt: "2026-12-01T08:00:00.000Z",
  },
  {
    id: "2",
    title: "Grocery Run",
    amountCents: 36_000,
    type: "expense",
    category: "groceries",
    date: "2026-12-02",
    notes: "Fresh food, fruit",
    createdAt: "2026-12-02T10:00:00.000Z",
    updatedAt: "2026-12-02T10:00:00.000Z",
  },
  {
    id: "3",
    title: 'Bistro "Le Nord"',
    amountCents: 22_000,
    type: "expense",
    category: "dining",
    date: "2026-12-02",
    notes: "Dinner with friends",
    createdAt: "2026-12-02T20:00:00.000Z",
    updatedAt: "2026-12-02T20:00:00.000Z",
  },
  {
    id: "4",
    title: "November Rent",
    amountCents: 120_000,
    type: "expense",
    category: "housing",
    date: "2026-11-01",
    notes: "Previous month",
    createdAt: "2026-11-01T09:00:00.000Z",
    updatedAt: "2026-11-01T09:00:00.000Z",
  },
];

describe("analytics helpers", () => {
  it("computes monthly income, expenses, net balance, and savings rate", () => {
    const summary = computeMonthlySummary(SAMPLE_TRANSACTIONS, "2026-12");
    expect(summary).toEqual({
      month: "2026-12",
      incomeCents: 400_000,
      expenseCents: 58_000,
      netCents: 342_000,
      transactionCount: 3,
      savingsRatePercent: 85.5,
    });
  });

  it("classifies budget progress into ok, warning, and over statuses", () => {
    const budgets: CategoryBudget[] = [
      { category: "groceries", monthlyLimitCents: 40_000 }, // 90% -> warning
      { category: "dining", monthlyLimitCents: 20_000 }, // 110% -> over
      { category: "transport", monthlyLimitCents: 10_000 }, // 0% -> ok
    ];

    const progress = computeBudgetProgress(SAMPLE_TRANSACTIONS, budgets, "2026-12");
    expect(progress.map((item) => [item.category, item.status, item.percentUsed])).toEqual([
      ["dining", "over", 110],
      ["groceries", "warning", 90],
      ["transport", "ok", 0],
    ]);
  });

  it("filters by month, type, category, and case-insensitive query", () => {
    const result = filterTransactions(SAMPLE_TRANSACTIONS, {
      month: "2026-12",
      type: "expense",
      query: "bistro",
    });
    expect(result).toHaveLength(1);
    expect(result[0]?.id).toBe("3");
  });

  it("formats EUR currency cleanly", () => {
    expect(formatCurrency(12345)).toBe("€123.45");
  });

  it("exports RFC-4180 escaped CSV rows with signed amounts", () => {
    const csv = exportTransactionsToCsv(SAMPLE_TRANSACTIONS.slice(0, 3));
    const lines = csv.split("\r\n");
    expect(lines[0]).toBe("Date,Title,Type,Category,Amount (EUR),Notes");
    expect(lines[1]).toBe("2026-12-01,Salary,income,Salary,4000.00,Monthly payroll");
    expect(lines[2]).toBe('2026-12-02,Grocery Run,expense,Groceries,-360.00,"Fresh food, fruit"');
    expect(lines[3]).toBe(
      '2026-12-02,"Bistro ""Le Nord""",expense,Dining Out,-220.00,Dinner with friends'
    );
  });
});
