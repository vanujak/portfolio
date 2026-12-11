import HeroTerminalSlot from "./HeroTerminalSlot";
import { HERO_CONTENT, PROFILE } from "@/data/portfolio";

const QUICK_COMMANDS = [
  "help",
  "whoami",
  "about",
  "skills",
  "projects",
  "contact",
  "cv",
  "secret",
  "clear",
];

function HeroCtas({ className = "" }) {
  return (
    <div
      className={`grid grid-cols-2 w-full max-w-sm gap-2.5 sm:flex sm:w-auto sm:max-w-none sm:items-center sm:justify-center sm:gap-3 ${className}`}
    >
      <a
        href="#projects"
        className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 sm:px-5 rounded-full text-sm font-semibold text-white bg-indigo-600 hover:bg-indigo-500 shadow-md transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-400 focus-visible:ring-offset-2 focus-visible:ring-offset-background"
      >
        View Projects
        <svg
          className="w-4 h-4"
          fill="none"
          stroke="currentColor"
          strokeWidth={2.2}
          viewBox="0 0 24 24"
          aria-hidden="true"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            d="M13.5 4.5L21 12m0 0l-7.5 7.5M21 12H3"
          />
        </svg>
      </a>
      <a
        href={PROFILE.cvUrl}
        download="Vanuja_Karunaratne_CV.pdf"
        className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 sm:px-5 rounded-full text-sm font-semibold text-zinc-800 dark:text-zinc-100 bg-background border border-zinc-300 dark:border-zinc-700 hover:border-indigo-500/60 hover:text-indigo-600 dark:hover:text-indigo-400 shadow-xs transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-400 focus-visible:ring-offset-2 focus-visible:ring-offset-background"
      >
        <svg
          className="w-4 h-4"
          fill="none"
          stroke="currentColor"
          strokeWidth={2.2}
          viewBox="0 0 24 24"
          aria-hidden="true"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            d="M3 16.5v2.25A2.25 2.25 0 005.25 21h13.5A2.25 2.25 0 0021 18.75V16.5M16.5 12L12 16.5m0 0L7.5 12m4.5 4.5V3"
          />
        </svg>
        Download CV
        <span className="sr-only"> (PDF)</span>
      </a>
    </div>
  );
}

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
            bash — {PROFILE.terminalHost}: ~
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
          {PROFILE.terminalHost}:~$ whoami
        </div>
        <div className="py-1 pl-3 border-l-2 border-emerald-500/60 space-y-2 max-w-3xl">
          <p className="text-2xl font-bold text-zinc-50 tracking-tight">
            {PROFILE.name}
          </p>
          <p className="text-base font-semibold text-emerald-400">
            {PROFILE.jobTitle}
          </p>
          <p className="text-sm font-semibold text-zinc-200">
            {HERO_CONTENT.headlinePrefix} {HERO_CONTENT.headlineAccent}
          </p>
          <p className="text-sm text-zinc-300 leading-relaxed">
            {HERO_CONTENT.summary}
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
          {PROFILE.terminalHost}:~$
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
        <div className="flex flex-col items-center text-center">
          {/* Single page-level <h1>: visible on mobile & tablet, mirrored visually by the terminal banner on desktop */}
          <h1 className="lg:sr-only mb-3 sm:mb-4 text-balance">
            <span className="block text-[2.5rem] sm:text-6xl font-extrabold tracking-tight leading-[1.1] text-zinc-900 dark:text-zinc-50">
              {PROFILE.name}
            </span>
            <span className="sr-only"> — </span>
            <span className="block mt-2 text-lg sm:text-2xl font-bold tracking-tight text-indigo-600 dark:text-indigo-400">
              {PROFILE.jobTitle}
            </span>
          </h1>

          {/* =========================================================
              MOBILE & TABLET VIEW (< 1024px): Clean Typographic Hero
             ========================================================= */}
          <div className="flex lg:hidden flex-col items-center w-full">
            <p className="text-[15px] sm:text-lg text-zinc-600 dark:text-zinc-400 max-w-md sm:max-w-xl mb-5 sm:mb-6 leading-relaxed text-pretty">
              {HERO_CONTENT.mobileSummary}
            </p>

            <HeroCtas className="mb-4 sm:mb-5" />

            <p className="text-xs font-medium text-zinc-500 dark:text-zinc-500">
              {HERO_CONTENT.mobileStack}
            </p>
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

          <HeroCtas className="mt-6" />
        </div>
      </div>
    </section>
  );
}
