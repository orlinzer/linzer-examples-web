import { z } from "zod";
import { BUDGET_CATEGORIES, CATEGORIES, TRANSACTION_TYPES } from "./types";

const MAX_AMOUNT_CENTS = 100_000_000; // €1,000,000.00 upper bound for sanity

function isValidIsoDate(value: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    return false;
  }
  const parts = value.split("-").map(Number);
  const year = parts[0];
  const month = parts[1];
  const day = parts[2];
  if (year === undefined || month === undefined || day === undefined) {
    return false;
  }
  const parsed = new Date(Date.UTC(year, month - 1, day));
  return (
    parsed.getUTCFullYear() === year &&
    parsed.getUTCMonth() === month - 1 &&
    parsed.getUTCDate() === day
  );
}

export const monthSchema = z
  .string()
  .regex(/^\d{4}-(0[1-9]|1[0-2])$/, "Month must be in YYYY-MM format");

export const isoDateSchema = z
  .string()
  .refine(isValidIsoDate, "Date must be a valid calendar date in YYYY-MM-DD format");

export const createTransactionSchema = z.object({
  title: z.string().trim().min(1, "Title is required").max(120, "Title must be 120 chars or fewer"),
  amountCents: z
    .number()
    .int("Amount must be an integer number of cents")
    .positive("Amount must be greater than zero")
    .max(MAX_AMOUNT_CENTS, "Amount exceeds maximum allowed value"),
  type: z.enum(TRANSACTION_TYPES),
  category: z.enum(CATEGORIES),
  date: isoDateSchema,
  notes: z.string().trim().max(500, "Notes must be 500 chars or fewer").optional().default(""),
});

export const updateTransactionSchema = z
  .object({
    title: z
      .string()
      .trim()
      .min(1, "Title cannot be empty")
      .max(120, "Title must be 120 chars or fewer")
      .optional(),
    amountCents: z
      .number()
      .int("Amount must be an integer number of cents")
      .positive("Amount must be greater than zero")
      .max(MAX_AMOUNT_CENTS, "Amount exceeds maximum allowed value")
      .optional(),
    type: z.enum(TRANSACTION_TYPES).optional(),
    category: z.enum(CATEGORIES).optional(),
    date: isoDateSchema.optional(),
    notes: z.string().trim().max(500, "Notes must be 500 chars or fewer").optional(),
  })
  .refine((data) => Object.keys(data).length > 0, {
    message: "At least one field must be provided to update",
  });

export const upsertBudgetSchema = z.object({
  category: z.enum(BUDGET_CATEGORIES),
  monthlyLimitCents: z
    .number()
    .int("Monthly limit must be an integer number of cents")
    .min(0, "Monthly limit cannot be negative")
    .max(MAX_AMOUNT_CENTS, "Monthly limit exceeds maximum allowed value"),
});

export const transactionFilterSchema = z.object({
  month: monthSchema.optional(),
  type: z.enum(["all", ...TRANSACTION_TYPES]).optional(),
  category: z.enum(["all", ...CATEGORIES]).optional(),
  query: z.string().trim().max(100).optional(),
});

export function parseAmountToCents(raw: string): number | null {
  const normalized = raw.trim().replace(",", ".");
  if (!/^\d+(\.\d{1,2})?$/.test(normalized)) {
    return null;
  }
  const value = Number(normalized);
  if (!Number.isFinite(value)) {
    return null;
  }
  const cents = Math.round(value * 100);
  if (cents <= 0 || cents > MAX_AMOUNT_CENTS) {
    return null;
  }
  return cents;
}
