import { NextRequest } from "next/server";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { GET as getBudgets, PUT as putBudget } from "@/app/api/budgets/route";
import { GET as exportCsv } from "@/app/api/transactions/export/route";
import {
  DELETE as deleteTransaction,
  GET as getTransaction,
  PATCH as patchTransaction,
} from "@/app/api/transactions/[id]/route";
import { GET as listTransactions, POST as createTransaction } from "@/app/api/transactions/route";
import { setFinanceRepository } from "@/lib/storage";
import { InMemoryFinanceRepository } from "@/lib/storage/repository";

describe("Finance API route handlers", () => {
  beforeEach(() => {
    setFinanceRepository(new InMemoryFinanceRepository());
  });

  afterEach(() => {
    setFinanceRepository(null);
  });

  it("lists seeded transactions filtered by month", async () => {
    const request = new NextRequest("http://localhost:3200/api/transactions?month=2026-12");
    const response = await listTransactions(request);
    expect(response.status).toBe(200);

    const payload = (await response.json()) as { transactions: Array<{ date: string }> };
    expect(payload.transactions.length).toBeGreaterThan(0);
    expect(payload.transactions.every((tx) => tx.date.startsWith("2026-12"))).toBe(true);
  });

  it("supports create, read, update, and delete lifecycle", async () => {
    const createReq = new NextRequest("http://localhost:3200/api/transactions", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        title: "Bookstore Purchase",
        amountCents: 2995,
        type: "expense",
        category: "entertainment",
        date: "2026-12-02",
        notes: "Clean Architecture",
      }),
    });
    const createRes = await createTransaction(createReq);
    expect(createRes.status).toBe(201);
    const { transaction: created } = (await createRes.json()) as {
      transaction: { id: string; title: string; amountCents: number };
    };
    expect(created.title).toBe("Bookstore Purchase");

    const getRes = await getTransaction(
      new NextRequest(`http://localhost:3200/api/transactions/${created.id}`),
      { params: Promise.resolve({ id: created.id }) }
    );
    expect(getRes.status).toBe(200);

    const patchRes = await patchTransaction(
      new NextRequest(`http://localhost:3200/api/transactions/${created.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ amountCents: 3500 }),
      }),
      { params: Promise.resolve({ id: created.id }) }
    );
    expect(patchRes.status).toBe(200);
    const { transaction: updated } = (await patchRes.json()) as {
      transaction: { amountCents: number };
    };
    expect(updated.amountCents).toBe(3500);

    const deleteRes = await deleteTransaction(
      new NextRequest(`http://localhost:3200/api/transactions/${created.id}`, { method: "DELETE" }),
      { params: Promise.resolve({ id: created.id }) }
    );
    expect(deleteRes.status).toBe(200);

    const afterDeleteRes = await getTransaction(
      new NextRequest(`http://localhost:3200/api/transactions/${created.id}`),
      { params: Promise.resolve({ id: created.id }) }
    );
    expect(afterDeleteRes.status).toBe(404);
  });

  it("returns 400 on invalid transaction input", async () => {
    const badReq = new NextRequest("http://localhost:3200/api/transactions", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        title: "",
        amountCents: -50,
        type: "expense",
        category: "groceries",
        date: "not-a-date",
      }),
    });
    const response = await createTransaction(badReq);
    expect(response.status).toBe(400);
  });

  it("updates and retrieves category budgets", async () => {
    const putReq = new NextRequest("http://localhost:3200/api/budgets", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ category: "groceries", monthlyLimitCents: 52_000 }),
    });
    const putRes = await putBudget(putReq);
    expect(putRes.status).toBe(200);

    const getRes = await getBudgets();
    const payload = (await getRes.json()) as {
      budgets: Array<{ category: string; monthlyLimitCents: number }>;
    };
    const groceries = payload.budgets.find((item) => item.category === "groceries");
    expect(groceries?.monthlyLimitCents).toBe(52_000);
  });

  it("exports filtered transactions as CSV attachment", async () => {
    const res = await exportCsv(
      new NextRequest("http://localhost:3200/api/transactions/export?month=2026-12&type=income")
    );
    expect(res.status).toBe(200);
    expect(res.headers.get("Content-Type")).toContain("text/csv");
    const csv = await res.text();
    expect(csv).toContain("Date,Title,Type,Category,Amount (EUR),Notes");
    expect(csv).toContain("Monthly Software Engineer Salary");
    expect(csv).not.toContain("Apartment Rent");
  });
});
