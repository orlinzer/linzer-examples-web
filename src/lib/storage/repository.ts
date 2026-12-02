import { randomUUID } from "node:crypto";
import { createSeedSnapshot } from "@/lib/domain/seed";
import type {
  CategoryBudget,
  CreateTransactionInput,
  FinanceStoreSnapshot,
  Transaction,
  UpdateTransactionInput,
} from "@/lib/domain/types";

export interface FinanceRepository {
  listTransactions(): Promise<Transaction[]>;
  getTransaction(id: string): Promise<Transaction | null>;
  createTransaction(input: CreateTransactionInput): Promise<Transaction>;
  updateTransaction(id: string, input: UpdateTransactionInput): Promise<Transaction | null>;
  deleteTransaction(id: string): Promise<boolean>;
  listBudgets(): Promise<CategoryBudget[]>;
  upsertBudget(budget: CategoryBudget): Promise<CategoryBudget>;
  resetDemoData(): Promise<FinanceStoreSnapshot>;
}

export class InMemoryFinanceRepository implements FinanceRepository {
  private snapshot: FinanceStoreSnapshot;

  constructor(initial?: FinanceStoreSnapshot) {
    this.snapshot = structuredClone(initial ?? createSeedSnapshot());
  }

  async listTransactions(): Promise<Transaction[]> {
    return structuredClone(this.snapshot.transactions);
  }

  async getTransaction(id: string): Promise<Transaction | null> {
    const found = this.snapshot.transactions.find((tx) => tx.id === id);
    return found ? structuredClone(found) : null;
  }

  async createTransaction(input: CreateTransactionInput): Promise<Transaction> {
    const now = new Date().toISOString();
    const transaction: Transaction = {
      id: `tx-${randomUUID()}`,
      title: input.title,
      amountCents: input.amountCents,
      type: input.type,
      category: input.category,
      date: input.date,
      notes: input.notes ?? "",
      createdAt: now,
      updatedAt: now,
    };
    this.snapshot.transactions.push(transaction);
    return structuredClone(transaction);
  }

  async updateTransaction(id: string, input: UpdateTransactionInput): Promise<Transaction | null> {
    const index = this.snapshot.transactions.findIndex((tx) => tx.id === id);
    if (index === -1) {
      return null;
    }
    const existing = this.snapshot.transactions[index];
    if (!existing) {
      return null;
    }
    const updated: Transaction = {
      ...existing,
      ...input,
      notes: input.notes !== undefined ? input.notes : existing.notes,
      updatedAt: new Date().toISOString(),
    };
    this.snapshot.transactions[index] = updated;
    return structuredClone(updated);
  }

  async deleteTransaction(id: string): Promise<boolean> {
    const before = this.snapshot.transactions.length;
    this.snapshot.transactions = this.snapshot.transactions.filter((tx) => tx.id !== id);
    return this.snapshot.transactions.length < before;
  }

  async listBudgets(): Promise<CategoryBudget[]> {
    return structuredClone(this.snapshot.budgets);
  }

  async upsertBudget(budget: CategoryBudget): Promise<CategoryBudget> {
    const index = this.snapshot.budgets.findIndex((item) => item.category === budget.category);
    if (index === -1) {
      this.snapshot.budgets.push({ ...budget });
    } else {
      this.snapshot.budgets[index] = { ...budget };
    }
    return { ...budget };
  }

  async resetDemoData(): Promise<FinanceStoreSnapshot> {
    this.snapshot = createSeedSnapshot();
    return structuredClone(this.snapshot);
  }
}
