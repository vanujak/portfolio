"use client";

import { useEffect } from "react";
import Link from "next/link";

export default function ErrorPage({ error, retry }) {
  useEffect(() => {
    console.error("Unhandled route error:", error);
  }, [error]);

  const digest =
    error instanceof Error && typeof error.digest === "string"
      ? error.digest
      : null;

  return (
    <div className="min-h-screen flex items-center justify-center px-4 py-16 relative overflow-hidden isolate text-foreground">
      <div className="absolute inset-0 -z-20 bg-dot-grid pointer-events-none" />

      <div className="w-full max-w-lg rounded-2xl bg-zinc-950 border border-zinc-800/90 shadow-2xl overflow-hidden font-mono text-sm text-zinc-300">
        <div className="h-10 bg-zinc-900/95 border-b border-zinc-800 px-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="w-3 h-3 rounded-full bg-rose-500/80" />
            <span className="w-3 h-3 rounded-full bg-amber-500/80" />
            <span className="w-3 h-3 rounded-full bg-emerald-500/80" />
            <span className="ml-2 text-xs text-zinc-400 font-medium">
              bash — vanuja@devops-node: ~
            </span>
          </div>
          <span className="text-[11px] font-semibold text-amber-400 bg-amber-950/60 border border-amber-800/50 px-2.5 py-0.5 rounded-full">
            Runtime Error
          </span>
        </div>

        <div className="p-6 sm:p-8 space-y-4">
          <div className="text-emerald-400 font-bold">
            vanuja@devops-node:~$ systemctl status portfolio
          </div>
          <div className="pl-3 border-l-2 border-amber-500/60 space-y-2">
            <h1 className="text-xl sm:text-2xl font-bold text-zinc-50 tracking-tight font-sans">
              Something went wrong
            </h1>
            <p className="text-sm text-zinc-400 leading-relaxed font-sans">
              An unexpected error occurred while rendering this page. You can
              try recovering right away or return to the homepage.
            </p>
            {digest && (
              <p className="text-xs text-zinc-500 pt-1">
                Error ID: <span className="text-zinc-300">{digest}</span>
              </p>
            )}
          </div>

          <div className="pt-2 flex flex-wrap items-center gap-3 font-sans">
            <button
              type="button"
              onClick={() => retry()}
              className="inline-flex items-center justify-center px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-sm font-semibold transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-400"
            >
              Try Again
            </button>
            <Link
              href="/"
              className="inline-flex items-center justify-center px-5 py-2.5 rounded-xl bg-zinc-900 hover:bg-zinc-800 border border-zinc-800 text-zinc-200 text-sm font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-400"
            >
              Return Home
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
