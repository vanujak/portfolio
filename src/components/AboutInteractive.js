"use client";

import { useState } from "react";
import dynamic from "next/dynamic";

const AboutModal = dynamic(() => import("./modals/AboutModal"));

export function AboutBioCollapse({ children }) {
  const [isBioExpanded, setIsBioExpanded] = useState(false);

  return (
    <>
      <div
        id="about-bio-more"
        className={`grid transition-[grid-template-rows,opacity] duration-300 ease-out md:block md:opacity-100 ${
          isBioExpanded
            ? "grid-rows-[1fr] opacity-100"
            : "grid-rows-[0fr] opacity-0"
        }`}
      >
        <div className="overflow-hidden md:overflow-visible">{children}</div>
      </div>

      <button
        type="button"
        onClick={() => setIsBioExpanded((prev) => !prev)}
        aria-expanded={isBioExpanded}
        aria-controls="about-bio-more"
        className="md:hidden mt-1.5 inline-flex items-center gap-1 text-xs font-bold text-indigo-600 dark:text-indigo-400 hover:opacity-80 transition-opacity cursor-pointer rounded focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500"
      >
        <span>{isBioExpanded ? "Show less" : "Read more"}</span>
        <svg
          className={`w-3.5 h-3.5 transition-transform duration-200 ${
            isBioExpanded ? "rotate-180" : ""
          }`}
          fill="none"
          stroke="currentColor"
          strokeWidth={2.4}
          viewBox="0 0 24 24"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            d="M19.5 8.25l-7.5 7.5-7.5-7.5"
          />
        </svg>
      </button>
    </>
  );
}

export function AboutStats({ stats }) {
  const [activeModal, setActiveModal] = useState(null);

  return (
    <>
      {/* Mobile Stats: Compact Inline Pill Chips (< md only) */}
      <div className="flex flex-wrap gap-1.5 mt-3 md:hidden">
        {stats.map((stat) => (
          <button
            key={stat.id}
            type="button"
            onClick={() => setActiveModal(stat.id)}
            className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-background border border-zinc-200/80 dark:border-zinc-800/80 hover:border-indigo-500/50 dark:hover:border-indigo-400/50 active:scale-[0.98] transition-all duration-150 cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500/40"
          >
            <span className="text-xs font-extrabold text-indigo-600 dark:text-indigo-400 tabular-nums">
              {stat.value}
            </span>
            <span className="text-xs font-medium text-zinc-700 dark:text-zinc-300">
              {stat.label}
            </span>
            <svg
              className="w-3 h-3 text-zinc-400 dark:text-zinc-500 shrink-0"
              fill="none"
              stroke="currentColor"
              strokeWidth={2.4}
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M8.25 4.5l7.5 7.5-7.5 7.5"
              />
            </svg>
          </button>
        ))}
      </div>

      {/* Desktop Stats Grid (md+) */}
      <div className="hidden md:grid md:grid-cols-5 gap-3 mt-6">
        {stats.map((stat) => (
          <button
            key={stat.id}
            type="button"
            onClick={() => setActiveModal(stat.id)}
            className="bg-background p-3.5 rounded-xl border border-zinc-200/70 dark:border-zinc-800/70 text-left hover:border-indigo-500/50 dark:hover:border-indigo-400/50 transition-colors duration-200 cursor-pointer w-full group focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500"
          >
            <div className="text-3xl font-extrabold text-indigo-600 dark:text-indigo-400 group-hover:text-indigo-500 transition-colors">
              {stat.value}
            </div>
            <div className="text-xs font-medium text-zinc-600 dark:text-zinc-400 mt-1 flex items-center justify-between">
              <span>{stat.label}</span>
              <span className="text-[10px] text-indigo-600 dark:text-indigo-400 opacity-0 group-hover:opacity-100 group-focus-visible:opacity-100 transition-opacity whitespace-nowrap ml-1">
                More →
              </span>
            </div>
          </button>
        ))}
      </div>

      {activeModal && (
        <AboutModal
          activeModal={activeModal}
          onClose={() => setActiveModal(null)}
        />
      )}
    </>
  );
}
