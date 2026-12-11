import HeroTerminalSlot from "./HeroTerminalSlot";

const QUICK_COMMANDS = [
  "help",
  "whoami",
  "about",
  "skills",
  "projects",
  "contact",
  "secret",
  "clear",
];

function StaticTerminalFallback() {
  return (
    <div className="w-full h-[530px] rounded-2xl bg-zinc-950 border border-zinc-800/90 shadow-2xl flex flex-col overflow-hidden text-left font-mono text-sm text-zinc-300 select-none cursor-text relative">
      {/* Terminal Window Header Bar */}
      <div className="h-10 w-full bg-zinc-900/95 border-b border-zinc-800 px-4 flex items-center justify-between flex-shrink-0">
        <div className="flex items-center gap-2">
          <span className="w-3 h-3 rounded-full bg-rose-500/80" />
          <span className="w-3 h-3 rounded-full bg-amber-500/80" />
          <span className="w-3 h-3 rounded-full bg-emerald-500/80" />
          <span className="ml-2 text-xs text-zinc-400 font-medium">
            bash — vanuja@devops-node: ~
          </span>
        </div>

        <div className="flex items-center gap-2 text-[11px] text-emerald-400 bg-emerald-950/50 border border-emerald-800/50 px-2.5 py-0.5 rounded-full">
          <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
          SSH Connected
        </div>
      </div>

      {/* Initial Terminal Output (SSR Shell) */}
      <div className="flex-grow p-6 overflow-y-auto space-y-3 select-text custom-scrollbar">
        <div className="whitespace-pre-wrap leading-relaxed text-emerald-400 font-bold">
          vanuja@devops-node:~$ whoami
        </div>
        <div className="py-1 pl-3 border-l-2 border-emerald-500/60 space-y-2 max-w-3xl">
          <div className="text-lg sm:text-xl font-bold text-zinc-50 tracking-tight">
            Building Reliable{" "}
            <span className="text-emerald-400">
              Cloud &amp; DevOps Solutions
            </span>
          </div>
          <p className="text-sm text-zinc-300 leading-relaxed">
            Hi, I&apos;m Vanuja Karunaratne, a Computer Engineering
            undergraduate at the University of Ruhuna. I am passionate about
            DevOps, automated cloud infrastructure, and MLOps, focusing on
            streamlining software delivery.
          </p>
        </div>
        <div className="whitespace-pre-wrap leading-relaxed text-zinc-400 font-medium text-xs">
          Type &apos;help&apos; or click a command below to explore.
        </div>
      </div>

      {/* Quick-Command Chips Bar */}
      <div className="px-4 py-2 bg-zinc-900/60 border-t border-zinc-800/80 flex items-center gap-1.5 flex-wrap flex-shrink-0">
        <span className="text-[11px] text-zinc-500 mr-1 select-none">
          Quick run:
        </span>
        {QUICK_COMMANDS.map((cmd) => (
          <span
            key={cmd}
            className="px-2 py-0.5 rounded-md text-xs font-mono bg-zinc-900 text-zinc-200 border border-zinc-800"
          >
            {cmd}
          </span>
        ))}
      </div>

      {/* Terminal Prompt Input Line */}
      <div className="h-11 w-full bg-zinc-950 border-t border-zinc-800/80 px-4 flex items-center gap-2 flex-shrink-0">
        <span className="text-emerald-400 font-bold flex-shrink-0 select-none">
          vanuja@devops-node:~$
        </span>
        <div className="relative flex-grow flex items-center">
          <span
            className="w-2 h-4 bg-emerald-400 animate-pulse mr-2 flex-shrink-0 pointer-events-none"
            aria-hidden="true"
          />
          <span className="text-zinc-600 truncate">
            type a command (e.g. &apos;help&apos;, &apos;projects&apos;, &apos;skills&apos;)...
          </span>
        </div>
      </div>
    </div>
  );
}

export default function Hero() {
  return (
    <section className="relative flex items-center justify-center pt-21 pb-5 sm:pt-28 sm:pb-14 lg:pt-28 lg:pb-16 overflow-hidden isolate">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 w-full">
        {/* =========================================================
            MOBILE & TABLET VIEW (< 1024px): Clean Typographic Hero
           ========================================================= */}
        <div className="flex lg:hidden flex-col items-center text-center">
          <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-indigo-50/80 dark:bg-indigo-950/40 border border-indigo-200/70 dark:border-indigo-800/60 text-indigo-600 dark:text-indigo-400 text-xs font-semibold mb-2.5 sm:mb-4">
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
            Cloud, DevOps &amp; MLOps Engineering
          </div>

          <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight text-zinc-900 dark:text-zinc-50 mb-2 sm:mb-4 leading-tight text-balance">
            Building Reliable
            <br />
            <span className="text-indigo-600 dark:text-indigo-400">
              Cloud &amp; DevOps Solutions
            </span>
          </h1>

          <p className="text-sm sm:text-lg text-zinc-600 dark:text-zinc-400 max-w-xl mb-3 sm:mb-5 leading-relaxed text-pretty">
            Hi, I&apos;m Vanuja Karunaratne, a Computer Engineering undergraduate at
            the University of Ruhuna. I am passionate about DevOps, automated
            cloud infrastructure, and MLOps, focusing on streamlining software
            delivery.
          </p>

          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-xl bg-zinc-950 border border-zinc-800 font-mono text-[11px] sm:text-xs text-zinc-300 max-w-full overflow-x-auto shadow-xs">
            <span className="text-emerald-400 font-bold shrink-0">$</span>
            <span className="truncate">
              Docker • Terraform • Jenkins • Ansible • AWS • MLOps
            </span>
          </div>
        </div>

        {/* =========================================================
            DESKTOP VIEW (>= 1024px): Centered Command-Center Terminal
           ========================================================= */}
        <div className="hidden lg:flex flex-col items-center w-full">
          <div className="w-full relative">
            <div className="absolute -inset-1 rounded-3xl bg-gradient-to-r from-emerald-500/10 via-zinc-500/5 to-emerald-500/10 blur-xl -z-10 pointer-events-none" />
            <HeroTerminalSlot>
              <StaticTerminalFallback />
            </HeroTerminalSlot>
          </div>
        </div>
      </div>
    </section>
  );
}
