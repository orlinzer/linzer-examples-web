import { describe, expect, it } from "vitest";
import {
  createTransactionSchema,
  isoDateSchema,
  parseAmountToCents,
  updateTransactionSchema,
  upsertBudgetSchema,
} from "./schemas";

describe("parseAmountToCents", () => {
  it("parses dot and comma decimal strings accurately into integer cents", () => {
    expect(parseAmountToCents("42.50")).toBe(4250);
    expect(parseAmountToCents("42,5")).toBe(4250);
    expect(parseAmountToCents("100")).toBe(10000);
    expect(parseAmountToCents("0.01")).toBe(1);
  });

  it("rejects zero, negative, non-numeric, or >2 decimal values", () => {
    expect(parseAmountToCents("0")).toBeNull();
    expect(parseAmountToCents("-10.00")).toBeNull();
    expect(parseAmountToCents("12.345")).toBeNull();
    expect(parseAmountToCents("abc")).toBeNull();
  });
});

describe("domain schemas", () => {
  it("rejects impossible calendar dates", () => {
    expect(isoDateSchema.safeParse("2026-02-28").success).toBe(true);
    expect(isoDateSchema.safeParse("2026-02-30").success).toBe(false);
    expect(isoDateSchema.safeParse("2026-13-01").success).toBe(false);
  });

  it("validates a complete create transaction payload", () => {
    const result = createTransactionSchema.safeParse({
      title: "  Coffee Beans  ",
      amountCents: 1850,
      type: "expense",
      category: "groceries",
      date: "2026-12-02",
    });
    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data.title).toBe("Coffee Beans");
      expect(result.data.notes).toBe("");
    }
  });

  it("requires at least one field for updateTransactionSchema", () => {
    expect(updateTransactionSchema.safeParse({}).success).toBe(false);
    expect(updateTransactionSchema.safeParse({ title: "Updated Title" }).success).toBe(true);
  });

  it("rejects income-only categories in upsertBudgetSchema", () => {
    expect(
      upsertBudgetSchema.safeParse({ category: "groceries", monthlyLimitCents: 40_000 }).success
    ).toBe(true);
    expect(
      upsertBudgetSchema.safeParse({ category: "salary", monthlyLimitCents: 40_000 }).success
    ).toBe(false);
  });
});
