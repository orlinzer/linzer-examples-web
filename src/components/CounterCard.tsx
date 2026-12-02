"use client";

import { useState } from "react";

export function CounterCard() {
  const [count, setCount] = useState(0);

  return (
    <div className="rounded-xl border border-slate-800 bg-slate-900/70 p-6">
      <p className="text-sm font-medium text-slate-400">Interactive Client Component</p>
      <p className="mt-2 text-3xl font-semibold tabular-nums">{count}</p>
      <div className="mt-4 flex gap-3">
        <button
          type="button"
          onClick={() => setCount((value) => value + 1)}
          className="rounded-lg bg-sky-500 px-4 py-2 text-sm font-medium text-slate-950 transition hover:bg-sky-400"
        >
          Increment
        </button>
        <button
          type="button"
          onClick={() => setCount(0)}
          className="rounded-lg border border-slate-700 px-4 py-2 text-sm font-medium text-slate-200 transition hover:bg-slate-800"
        >
          Reset
        </button>
      </div>
    </div>
  );
}
