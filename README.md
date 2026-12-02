# linzer-examples-web — Personal Expense & Budget Tracker

[![CI](https://github.com/orlinzer/linzer-examples-web/actions/workflows/ci.yml/badge.svg)](https://github.com/orlinzer/linzer-examples-web/actions/workflows/ci.yml)
[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](./LICENSE)

A clean, full-stack **Personal Expense & Budget Tracker** built with **Next.js (App Router)**, **React**, **TypeScript**, **Tailwind CSS**, and **Zod**. Designed to run locally in seconds with zero external database setup while keeping domain logic and persistence cleanly decoupled.

## Architecture

```mermaid
flowchart LR
    UI["App Router UI\n(Server + Client Components)"] -->|URL-synced filters & fetch| API["Next.js API Route Handlers\n(/api/transactions, /api/budgets)"]
    API -->|Zod validation| Domain["Pure Domain & Analytics\n(schemas, summaries, budgets, CSV)"]
    API --> Port["FinanceRepository Interface"]
    UI -->|Initial Server Render| Port
    Port --> JsonStore["v1: JsonFileFinanceRepository\n(atomic local JSON file)"]
    Port -.->|v2+ swap| PgStore["v2+: PostgreSQL / Drizzle Adapter"]
```

## Key Features

- **Monthly Financial Dashboard (`/`):** KPI cards for Total Income, Total Expenses, Net Balance, and Savings Rate with pre-seeded demo data for immediate exploration.
- **Monthly Category Budgets:** Live progress bars with semantic thresholds (_On track_ < 80%, _Near limit_ 80–99%, _Over budget_ ≥ 100%) and an inline budget editor (`PUT /api/budgets`).
- **URL-Synced Search & Filtering:** Filter by month, transaction type, category, and free-text query (`?month=2026-12&type=expense&category=groceries&q=...`) so views are bookmarkable and survive page refresh.
- **Full CRUD + Detail View (`/transactions/[id]`):** Create, inspect, edit, and delete transactions with inline validation, delete confirmation, and dedicated 404/error states.
- **RFC-4180 CSV Export:** Download the currently filtered transactions directly from `/api/transactions/export`.
- **Safe Integer Money Math:** All monetary values are stored and calculated in **integer cents** to eliminate floating-point rounding drift.

## Quickstart

```bash
npm install
npm run dev
```

Open `http://localhost:3200`. Demo data is automatically seeded into `./data/finance-store.json` on first run (and can be restored anytime via **Reset Demo Data**).

## API Endpoints

| Method   | Endpoint                   | Description                                             |
| -------- | -------------------------- | ------------------------------------------------------- |
| `GET`    | `/api/health`              | Service health check                                    |
| `GET`    | `/api/transactions`        | List transactions (`?month=YYYY-MM&type=&category=&q=`) |
| `POST`   | `/api/transactions`        | Create a transaction (Zod-validated)                    |
| `GET`    | `/api/transactions/[id]`   | Fetch a single transaction                              |
| `PATCH`  | `/api/transactions/[id]`   | Partially update a transaction                          |
| `DELETE` | `/api/transactions/[id]`   | Delete a transaction                                    |
| `GET`    | `/api/transactions/export` | Download filtered transactions as CSV                   |
| `GET`    | `/api/budgets`             | List monthly category budgets                           |
| `PUT`    | `/api/budgets`             | Create or update a category's monthly budget limit      |
| `POST`   | `/api/reset`               | Restore pre-seeded demo transactions and budgets        |

## Design Decisions & Trade-offs

| Decision                                       | Why                                                                                                                     | Alternative Rejected                            | When to Revisit                                                     |
| ---------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------- | ------------------------------------------------------------------- |
| **Integer cents (`amountCents`)**              | Prevents IEEE-754 floating-point errors (`0.1 + 0.2 !== 0.3`) across totals and CSV exports.                            | Storing decimal `number` euros                  | Multi-currency support with variable minor units (JPY, BHD)         |
| **URL-synced filter state**                    | Keeps dashboard views shareable, refresh-safe, and compatible with Next.js Server Component rendering.                  | Client-only React `useState` filters            | Complex multi-facet analytics requiring saved filter presets        |
| **Repository port + atomic JSON store (`v1`)** | Zero-friction local run (`npm run dev` with no Docker/DB required) while keeping route handlers decoupled from storage. | Requiring PostgreSQL + migrations on first boot | Multi-user production deployment (`v2+` PostgreSQL/Drizzle adapter) |
| **Pure domain analytics (`src/lib/domain/`)**  | Enables fast, deterministic Vitest unit tests without spinning up React or a browser.                                   | Computing totals inline inside JSX components   | Server-side SQL aggregations at 100k+ rows                          |

## Verification

Run the exact CI pipeline locally:

```bash
npm run format:check
npm run lint
npm run typecheck
npm test
npm run build
```

Observed results:

- **Tests:** 4 test files, 18/18 tests passing (`schemas`, `analytics`, `health`, and API route handler contracts via `InMemoryFinanceRepository`).
- **Build:** Production `next build` compiles cleanly with strict TypeScript (`strict: true`, `noUncheckedIndexedAccess: true`).

## Roadmap (`v2+` Pluggable Extensions)

| `v1` Default                | Planned `v2+` Extension                            |
| --------------------------- | -------------------------------------------------- |
| `JsonFileFinanceRepository` | `PostgresFinanceRepository` (Drizzle ORM / Prisma) |
| Single-user local demo      | Session authentication + per-user workspaces       |
| Manual transaction entry    | Recurring transactions & bank CSV import           |
| Fixed EUR display           | Multi-currency accounts with FX conversion         |

## License

This project is licensed under the [MIT License](./LICENSE).
