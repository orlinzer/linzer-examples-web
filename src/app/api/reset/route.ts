import { NextResponse } from "next/server";
import { getFinanceRepository } from "@/lib/storage";

export async function POST() {
  const repository = getFinanceRepository();
  const snapshot = await repository.resetDemoData();
  return NextResponse.json({
    reset: true,
    transactionCount: snapshot.transactions.length,
    budgetCount: snapshot.budgets.length,
  });
}
