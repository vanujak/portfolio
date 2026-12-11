import FooterLegalButtons from "./FooterLegalButtons";
import { PROFILE } from "@/data/portfolio";

export default function Footer({ lastUpdatedSlot = "December 2026" }) {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="bg-background-secondary/30 backdrop-blur-[2px] border-t border-zinc-200/20 dark:border-zinc-800/20 py-4 sm:py-8 relative z-30">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 flex flex-col md:flex-row justify-between items-center gap-2.5 sm:gap-6">
        {/* Logo / Brand */}
        <div className="flex items-center gap-2">
          <span className="text-base font-bold tracking-tight text-zinc-900 dark:text-zinc-50">
            {PROFILE.brand}
            <span className="text-indigo-600 dark:text-indigo-400">.</span>
          </span>
        </div>

        {/* Copyright & Last Updated */}
        <div className="flex flex-col items-center md:items-start gap-1">
          <p className="text-xs text-zinc-600 dark:text-zinc-400 text-center md:text-left">
            &copy; {currentYear} {PROFILE.name}. All rights reserved. Built with
            Next.js and Tailwind CSS.
          </p>
          <p className="text-[11px] text-zinc-500 dark:text-zinc-400 font-medium">
            Last updated: {lastUpdatedSlot}
          </p>
        </div>

        {/* Privacy & Terms Lazy Modal Triggers */}
        <FooterLegalButtons />
      </div>
    </footer>
  );
}
