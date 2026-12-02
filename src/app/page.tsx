import { DashboardClient } from "@/components/DashboardClient";
import {
  computeBudgetProgress,
  computeMonthlySummary,
  filterTransactions,
  getAvailableMonths,
} from "@/lib/domain/analytics";
import { monthSchema, transactionFilterSchema } from "@/lib/domain/schemas";
import { DEFAULT_DEMO_MONTH } from "@/lib/domain/seed";
import { getFinanceRepository } from "@/lib/storage";

export const dynamic = "force-dynamic";

interface HomePageProps {
  searchParams: Promise<{
    month?: string;
    type?: string;
    category?: string;
    q?: string;
  }>;
}

export default async function HomePage({ searchParams }: HomePageProps) {
  const params = await searchParams;
  const repository = getFinanceRepository();
  const [allTransactions, budgets] = await Promise.all([
    repository.listTransactions(),
    repository.listBudgets(),
  ]);

  const availableMonths = getAvailableMonths(allTransactions, DEFAULT_DEMO_MONTH);
  const parsedMonth = monthSchema.safeParse(params.month);
  const selectedMonth = parsedMonth.success
    ? parsedMonth.data
    : (availableMonths[0] ?? DEFAULT_DEMO_MONTH);

  const parsedFilters = transactionFilterSchema.safeParse({
    month: selectedMonth,
    type: params.type,
    category: params.category,
    query: params.q,
  });

  const selectedType = parsedFilters.success ? (parsedFilters.data.type ?? "all") : "all";
  const selectedCategory = parsedFilters.success ? (parsedFilters.data.category ?? "all") : "all";
  const searchQuery = parsedFilters.success ? (parsedFilters.data.query ?? "") : "";

  const filteredTransactions = filterTransactions(allTransactions, {
    month: selectedMonth,
    type: selectedType,
    category: selectedCategory,
    query: searchQuery,
  });

  const summary = computeMonthlySummary(allTransactions, selectedMonth);
  const budgetProgress = computeBudgetProgress(allTransactions, budgets, selectedMonth);

  return (
    <DashboardClient
      selectedMonth={selectedMonth}
      availableMonths={availableMonths}
      selectedType={selectedType}
      selectedCategory={selectedCategory}
      searchQuery={searchQuery}
      summary={summary}
      budgetProgress={budgetProgress}
      budgets={budgets}
      transactions={filteredTransactions}
    />
  );
}
