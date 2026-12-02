import { randomUUID } from "node:crypto";
import { mkdir, readFile, rename, writeFile } from "node:fs/promises";
import { dirname, resolve } from "node:path";
import { createSeedSnapshot } from "@/lib/domain/seed";
import type {
  CategoryBudget,
  CreateTransactionInput,
  FinanceStoreSnapshot,
  Transaction,
  UpdateTransactionInput,
} from "@/lib/domain/types";
import type { FinanceRepository } from "./repository";

export class JsonFileFinanceRepository implements FinanceRepository {
  private readonly filePath: string;
  private writeQueue: Promise<unknown> = Promise.resolve();

  constructor(filePath: string) {
    this.filePath = resolve(filePath);
  }

  private async readSnapshot(): Promise<FinanceStoreSnapshot> {
    try {
      const raw = await readFile(this.filePath, "utf8");
      const parsed = JSON.parse(raw) as Partial<FinanceStoreSnapshot>;
      if (Array.isArray(parsed.transactions) && Array.isArray(parsed.budgets)) {
        return {
          transactions: parsed.transactions,
          budgets: parsed.budgets,
        };
      }
    } catch {
      // File missing or unreadable: fall back to fresh seed data.
    }

    const seed = createSeedSnapshot();
    await this.persistSnapshot(seed);
    return seed;
  }

  private async persistSnapshot(snapshot: FinanceStoreSnapshot): Promise<void> {
    await mkdir(dirname(this.filePath), { recursive: true });
    const tempPath = `${this.filePath}.${randomUUID()}.tmp`;
    await writeFile(tempPath, JSON.stringify(snapshot, null, 2), "utf8");
    await rename(tempPath, this.filePath);
  }

  private enqueueWrite<T>(operation: (snapshot: FinanceStoreSnapshot) => T): Promise<T> {
    const task = this.writeQueue.then(async () => {
      const snapshot = await this.readSnapshot();
      const result = operation(snapshot);
      await this.persistSnapshot(snapshot);
      return result;
    });
    this.writeQueue = task.catch(() => undefined);
    return task;
  }

  async listTransactions(): Promise<Transaction[]> {
    const snapshot = await this.readSnapshot();
    return snapshot.transactions;
  }

  async getTransaction(id: string): Promise<Transaction | null> {
    const snapshot = await this.readSnapshot();
    return snapshot.transactions.find((tx) => tx.id === id) ?? null;
  }

  async createTransaction(input: CreateTransactionInput): Promise<Transaction> {
    return this.enqueueWrite((snapshot) => {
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
      snapshot.transactions.push(transaction);
      return transaction;
    });
  }

  async updateTransaction(id: string, input: UpdateTransactionInput): Promise<Transaction | null> {
    return this.enqueueWrite((snapshot) => {
      const index = snapshot.transactions.findIndex((tx) => tx.id === id);
      if (index === -1) {
        return null;
      }
      const existing = snapshot.transactions[index];
      if (!existing) {
        return null;
      }
      const updated: Transaction = {
        ...existing,
        ...input,
        notes: input.notes !== undefined ? input.notes : existing.notes,
        updatedAt: new Date().toISOString(),
      };
      snapshot.transactions[index] = updated;
      return updated;
    });
  }

  async deleteTransaction(id: string): Promise<boolean> {
    return this.enqueueWrite((snapshot) => {
      const before = snapshot.transactions.length;
      snapshot.transactions = snapshot.transactions.filter((tx) => tx.id !== id);
      return snapshot.transactions.length < before;
    });
  }

  async listBudgets(): Promise<CategoryBudget[]> {
    const snapshot = await this.readSnapshot();
    return snapshot.budgets;
  }

  async upsertBudget(budget: CategoryBudget): Promise<CategoryBudget> {
    return this.enqueueWrite((snapshot) => {
      const index = snapshot.budgets.findIndex((item) => item.category === budget.category);
      if (index === -1) {
        snapshot.budgets.push({ ...budget });
      } else {
        snapshot.budgets[index] = { ...budget };
      }
      return { ...budget };
    });
  }

  async resetDemoData(): Promise<FinanceStoreSnapshot> {
    const task = this.writeQueue.then(async () => {
      const seed = createSeedSnapshot();
      await this.persistSnapshot(seed);
      return seed;
    });
    this.writeQueue = task.catch(() => undefined);
    return task;
  }
}
