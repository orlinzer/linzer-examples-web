import { NextRequest, NextResponse } from "next/server";
import { filterTransactions } from "@/lib/domain/analytics";
import { createTransactionSchema, transactionFilterSchema } from "@/lib/domain/schemas";
import { getFinanceRepository } from "@/lib/storage";

export async function GET(request: NextRequest) {
  const params = request.nextUrl.searchParams;
  const parsedFilters = transactionFilterSchema.safeParse({
    month: params.get("month") ?? undefined,
    type: params.get("type") ?? undefined,
    category: params.get("category") ?? undefined,
    query: params.get("q") ?? undefined,
  });

  if (!parsedFilters.success) {
    return NextResponse.json(
      {
        error: "Invalid query parameters",
        details: parsedFilters.error.flatten().fieldErrors,
      },
      { status: 400 }
    );
  }

  const repository = getFinanceRepository();
  const allTransactions = await repository.listTransactions();
  const filtered = filterTransactions(allTransactions, parsedFilters.data);

  return NextResponse.json({
    transactions: filtered,
    total: filtered.length,
  });
}

export async function POST(request: NextRequest) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Request body must be valid JSON" }, { status: 400 });
  }

  const parsed = createTransactionSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      {
        error: "Validation failed",
        details: parsed.error.flatten().fieldErrors,
      },
      { status: 400 }
    );
  }

  const repository = getFinanceRepository();
  const created = await repository.createTransaction(parsed.data);

  return NextResponse.json({ transaction: created }, { status: 201 });
}
