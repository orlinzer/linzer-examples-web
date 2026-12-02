import { join } from "node:path";
import { JsonFileFinanceRepository } from "./json-file-repository";
import type { FinanceRepository } from "./repository";

const DEFAULT_DATA_FILE = join(process.cwd(), "data", "finance-store.json");

let activeRepository: FinanceRepository | null = null;

export function getFinanceRepository(): FinanceRepository {
  if (!activeRepository) {
    const dataPath = process.env.DATA_FILE_PATH ?? DEFAULT_DATA_FILE;
    activeRepository = new JsonFileFinanceRepository(dataPath);
  }
  return activeRepository;
}

export function setFinanceRepository(repository: FinanceRepository | null): void {
  activeRepository = repository;
}
