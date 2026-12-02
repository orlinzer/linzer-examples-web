import {
  CATEGORY_LABELS,
  type BudgetProgress,
  type BudgetStatus,
  type CategoryBudget,
  type MonthlySummary,
  type Transaction,
  type TransactionFilters,
} from "./types";

export function getMonthFromDate(date: string): string {
  return date.slice(0, 7);
}

export function getAvailableMonths(transactions: Transaction[], fallbackMonth: string): string[] {
  const months = new Set<string>([fallbackMonth]);
  for (const tx of transactions) {
    months.add(getMonthFromDate(tx.date));
  }
  return Array.from(months).sort((a, b) => b.localeCompare(a));
}

export function filterTransactions(
  transactions: Transaction[],
  filters: TransactionFilters
): Transaction[] {
  const normalizedQuery = filters.query?.trim().toLowerCase() ?? "";

  return transactions
    .filter((tx) => {
      if (filters.month && getMonthFromDate(tx.date) !== filters.month) {
        return false;
      }
      if (filters.type && filters.type !== "all" && tx.type !== filters.type) {
        return false;
      }
      if (filters.category && filters.category !== "all" && tx.category !== filters.category) {
        return false;
      }
      if (normalizedQuery.length > 0) {
        const categoryLabel = CATEGORY_LABELS[tx.category].toLowerCase();
        const matches =
          tx.title.toLowerCase().includes(normalizedQuery) ||
          tx.notes.toLowerCase().includes(normalizedQuery) ||
          categoryLabel.includes(normalizedQuery);
        if (!matches) {
          return false;
        }
      }
      return true;
    })
    .sort((a, b) => {
      const dateCmp = b.date.localeCompare(a.date);
      if (dateCmp !== 0) {
        return dateCmp;
      }
      return b.createdAt.localeCompare(a.createdAt);
    });
}

export function computeMonthlySummary(transactions: Transaction[], month: string): MonthlySummary {
  let incomeCents = 0;
  let expenseCents = 0;
  let transactionCount = 0;

  for (const tx of transactions) {
    if (getMonthFromDate(tx.date) !== month) {
      continue;
    }
    transactionCount += 1;
    if (tx.type === "income") {
      incomeCents += tx.amountCents;
    } else {
      expenseCents += tx.amountCents;
    }
  }

  const netCents = incomeCents - expenseCents;
  const savingsRatePercent =
    incomeCents > 0 ? Math.round((netCents / incomeCents) * 1000) / 10 : null;

  return {
    month,
    incomeCents,
    expenseCents,
    netCents,
    transactionCount,
    savingsRatePercent,
  };
}

export function computeBudgetProgress(
  transactions: Transaction[],
  budgets: CategoryBudget[],
  month: string
): BudgetProgress[] {
  const spentByCategory = new Map<string, number>();

  for (const tx of transactions) {
    if (tx.type !== "expense" || getMonthFromDate(tx.date) !== month) {
      continue;
    }
    spentByCategory.set(tx.category, (spentByCategory.get(tx.category) ?? 0) + tx.amountCents);
  }

  return budgets
    .filter((budget) => budget.monthlyLimitCents > 0)
    .map((budget) => {
      const spentCents = spentByCategory.get(budget.category) ?? 0;
      const remainingCents = budget.monthlyLimitCents - spentCents;
      const percentUsed = Math.round((spentCents / budget.monthlyLimitCents) * 100);
      let status: BudgetStatus = "ok";
      if (percentUsed >= 100) {
        status = "over";
      } else if (percentUsed >= 80) {
        status = "warning";
      }

      return {
        category: budget.category,
        label: CATEGORY_LABELS[budget.category],
        limitCents: budget.monthlyLimitCents,
        spentCents,
        remainingCents,
        percentUsed,
        status,
      };
    })
    .sort((a, b) => b.percentUsed - a.percentUsed || b.spentCents - a.spentCents);
}

export function formatCurrency(cents: number, currency = "EUR"): string {
  return new Intl.NumberFormat("en-IE", {
    style: "currency",
    currency,
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(cents / 100);
}

export function formatCentsForInput(cents: number): string {
  return (cents / 100).toFixed(2);
}

export function formatMonthLabel(month: string): string {
  const parts = month.split("-").map(Number);
  const year = parts[0];
  const monthIndex = parts[1];
  if (year === undefined || monthIndex === undefined) {
    return month;
  }
  const date = new Date(Date.UTC(year, monthIndex - 1, 1));
  return new Intl.DateTimeFormat("en-US", {
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  }).format(date);
}

function escapeCsvCell(value: string): string {
  if (/[",\r\n]/.test(value)) {
    return `"${value.replace(/"/g, '""')}"`;
  }
  return value;
}

export function exportTransactionsToCsv(transactions: Transaction[]): string {
  const header = ["Date", "Title", "Type", "Category", "Amount (EUR)", "Notes"];
  const rows = transactions.map((tx) => {
    const signedAmount = (tx.type === "expense" ? -tx.amountCents : tx.amountCents) / 100;
    return [
      tx.date,
      tx.title,
      tx.type,
      CATEGORY_LABELS[tx.category],
      signedAmount.toFixed(2),
      tx.notes,
    ].map(escapeCsvCell);
  });

  return [header.join(","), ...rows.map((row) => row.join(","))].join("\r\n");
}
