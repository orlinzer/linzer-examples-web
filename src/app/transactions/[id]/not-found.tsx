import Link from "next/link";

export default function TransactionNotFound() {
  return (
    <main className="mx-auto flex max-w-xl flex-col items-center justify-center gap-4 px-4 py-24 text-center">
      <p className="text-xs font-semibold uppercase tracking-widest text-sky-400">404</p>
      <h1 className="text-2xl font-bold text-slate-100">Transaction not found</h1>
      <p className="text-sm text-slate-400">
        The transaction you requested does not exist or has already been deleted.
      </p>
      <Link
        href="/"
        className="mt-2 rounded-lg bg-sky-500 px-4 py-2 text-sm font-semibold text-slate-950 transition hover:bg-sky-400"
      >
        Return to Dashboard
      </Link>
    </main>
  );
}
