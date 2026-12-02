# linzer-examples-web

Web application example built with **Next.js (App Router)**, **React**, **TypeScript**, and **Tailwind CSS**.

## Stack

- **Framework:** Next.js 15 (App Router) + React 19
- **Language:** TypeScript (`strict: true`, `noUncheckedIndexedAccess`)
- **Styling:** Tailwind CSS v4
- **Quality & Tests:** ESLint, Prettier, Vitest, GitHub Actions CI

## Quickstart

```bash
npm install
npm run dev
```

Open `http://localhost:3200` (health endpoint: `http://localhost:3200/api/health`).

## Scripts

- `npm run dev` — start Next.js dev server on port `3200`
- `npm run build` — create production build
- `npm run start` — run production server on port `3200`
- `npm run lint` — run ESLint
- `npm run format:check` — check Prettier formatting
- `npm run typecheck` — run TypeScript compiler checks
- `npm test` — run Vitest unit tests

## License

This project is licensed under the [MIT License](./LICENSE).
