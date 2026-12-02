import { NextRequest, NextResponse } from "next/server";
import { upsertBudgetSchema } from "@/lib/domain/schemas";
import { getFinanceRepository } from "@/lib/storage";

export async function GET() {
  const repository = getFinanceRepository();
  const budgets = await repository.listBudgets();
  return NextResponse.json({ budgets });
}

export async function PUT(request: NextRequest) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Request body must be valid JSON" }, { status: 400 });
  }

  const parsed = upsertBudgetSchema.safeParse(body);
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
  const budget = await repository.upsertBudget(parsed.data);

  return NextResponse.json({ budget });
}
