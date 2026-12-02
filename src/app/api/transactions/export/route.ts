import { NextRequest, NextResponse } from "next/server";
import { exportTransactionsToCsv, filterTransactions } from "@/lib/domain/analytics";
import { transactionFilterSchema } from "@/lib/domain/schemas";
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
  const csv = exportTransactionsToCsv(filtered);
  const fileSuffix = parsedFilters.data.month ?? "all";

  return new NextResponse(csv, {
    status: 200,
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="transactions-${fileSuffix}.csv"`,
      "Cache-Control": "no-store",
    },
  });
}
