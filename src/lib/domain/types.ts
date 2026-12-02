export const TRANSACTION_TYPES = ["expense", "income"] as const;
export type TransactionType = (typeof TRANSACTION_TYPES)[number];

export const CATEGORIES = [
  "housing",
  "groceries",
  "dining",
  "transport",
  "utilities",
  "subscriptions",
  "health",
  "entertainment",
  "salary",
  "freelance",
  "other",
] as const;
export type Category = (typeof CATEGORIES)[number];

export const BUDGET_CATEGORIES = [
  "housing",
  "groceries",
  "dining",
  "transport",
  "utilities",
  "subscriptions",
  "health",
  "entertainment",
  "other",
] as const;
export type BudgetCategory = (typeof BUDGET_CATEGORIES)[number];

export const CATEGORY_LABELS: Record<Category, string> = {
  housing: "Housing",
  groceries: "Groceries",
  dining: "Dining Out",
  transport: "Transport",
  utilities: "Utilities",
  subscriptions: "Subscriptions",
  health: "Health & Fitness",
  entertainment: "Entertainment",
  salary: "Salary",
  freelance: "Freelance",
  other: "Other",
};

export interface Transaction {
  id: string;
  title: string;
  amountCents: number;
  type: TransactionType;
  category: Category;
  date: string; // YYYY-MM-DD
  notes: string;
  createdAt: string;
  updatedAt: string;
}

export interface CreateTransactionInput {
  title: string;
  amountCents: number;
  type: TransactionType;
  category: Category;
  date: string;
  notes?: string;
}

export interface UpdateTransactionInput {
  title?: string;
  amountCents?: number;
  type?: TransactionType;
  category?: Category;
  date?: string;
  notes?: string;
}

export interface CategoryBudget {
  category: BudgetCategory;
  monthlyLimitCents: number;
}

export interface TransactionFilters {
  month?: string; // YYYY-MM
  type?: "all" | TransactionType;
  category?: "all" | Category;
  query?: string;
}

export interface MonthlySummary {
  month: string;
  incomeCents: number;
  expenseCents: number;
  netCents: number;
  transactionCount: number;
  savingsRatePercent: number | null;
}

export type BudgetStatus = "ok" | "warning" | "over";

export interface BudgetProgress {
  category: BudgetCategory;
  label: string;
  limitCents: number;
  spentCents: number;
  remainingCents: number;
  percentUsed: number;
  status: BudgetStatus;
}

export interface FinanceStoreSnapshot {
  transactions: Transaction[];
  budgets: CategoryBudget[];
}
