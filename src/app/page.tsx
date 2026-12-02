import { CounterCard } from "@/components/CounterCard";
import { getHealthStatus } from "@/lib/health";

export default function HomePage() {
  const health = getHealthStatus();

  return (
    <main className="mx-auto flex min-h-screen max-w-2xl flex-col justify-center gap-6 px-6 py-16">
      <header className="space-y-2">
        <span className="inline-flex items-center rounded-full border border-sky-500/30 bg-sky-500/10 px-3 py-1 text-xs font-medium text-sky-300">
          Next.js App Router · TypeScript · Tailwind CSS
        </span>
        <h1 className="text-3xl font-bold tracking-tight">linzer-examples-web</h1>
        <p className="text-slate-400">
          Clean starter web application ready for feature development, automated testing, and CI.
        </p>
      </header>

      <CounterCard />

      <footer className="rounded-xl border border-slate-800 bg-slate-900/40 p-4 text-sm text-slate-400">
        Service status:{" "}
        <span className="font-mono text-emerald-400">
          {health.service} ({health.status})
        </span>{" "}
        · Health endpoint: <code className="text-slate-200">/api/health</code>
      </footer>
    </main>
  );
}
