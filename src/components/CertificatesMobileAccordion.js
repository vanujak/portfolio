"use client";

import { useState } from "react";

function MobileCertRow({ item, isExpanded, onToggle, isNested = false }) {
  const panelId = `cert-panel-${item.id}`;

  return (
    <div
      className={
        isNested
          ? "transition-colors duration-200"
          : `bg-background-secondary/50 border rounded-2xl overflow-hidden transition-colors duration-200 ${
              isExpanded
                ? "border-indigo-500/40 dark:border-indigo-400/40"
                : "border-zinc-200/70 dark:border-zinc-800/70"
            }`
      }
    >
      <button
        type="button"
        onClick={() => onToggle(item.id)}
        aria-expanded={isExpanded}
        aria-controls={panelId}
        className="w-full px-3 py-2.5 flex items-center gap-2.5 text-left cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500/40"
      >
        {item.summary}

        <span
          className={`w-7 h-7 rounded-full flex items-center justify-center shrink-0 border transition-all duration-200 ${
            isExpanded
              ? "bg-indigo-50 dark:bg-indigo-950/50 border-indigo-200/70 dark:border-indigo-800/60 text-indigo-600 dark:text-indigo-400 rotate-180"
              : "bg-background/60 dark:bg-zinc-900/60 border-zinc-200/60 dark:border-zinc-800/60 text-zinc-500 dark:text-zinc-400"
          }`}
        >
          <svg
            className="w-3.5 h-3.5"
            fill="none"
            stroke="currentColor"
            strokeWidth={2.2}
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M19.5 8.25l-7.5 7.5-7.5-7.5"
            />
          </svg>
        </span>
      </button>

      <div
        id={panelId}
        className={`grid transition-[grid-template-rows,opacity] duration-300 ease-out ${
          isExpanded
            ? "grid-rows-[1fr] opacity-100"
            : "grid-rows-[0fr] opacity-0"
        }`}
      >
        <div className="overflow-hidden">{item.details}</div>
      </div>
    </div>
  );
}

export default function CertificatesMobileAccordion({
  featuredItems,
  otherItems,
  otherHeader,
}) {
  const [expandedCertId, setExpandedCertId] = useState(null);
  const [isOtherOpen, setIsOtherOpen] = useState(false);

  const toggleCert = (id) => {
    setExpandedCertId((prev) => (prev === id ? null : id));
  };

  return (
    <div className="md:hidden space-y-2">
      {featuredItems.map((item) => (
        <MobileCertRow
          key={item.id}
          item={item}
          isExpanded={expandedCertId === item.id}
          onToggle={toggleCert}
        />
      ))}

      {otherItems.length > 0 && (
        <div
          className={`bg-background-secondary/50 border rounded-2xl overflow-hidden transition-colors duration-200 ${
            isOtherOpen
              ? "border-indigo-500/40 dark:border-indigo-400/40"
              : "border-zinc-200/70 dark:border-zinc-800/70"
          }`}
        >
          <button
            type="button"
            onClick={() => setIsOtherOpen((prev) => !prev)}
            aria-expanded={isOtherOpen}
            aria-controls="other-certificates-panel"
            className="w-full px-3 py-2.5 flex items-center justify-between gap-2.5 text-left cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500/40"
          >
            {otherHeader}

            <span
              className={`w-7 h-7 rounded-full flex items-center justify-center shrink-0 border transition-all duration-200 ${
                isOtherOpen
                  ? "bg-indigo-50 dark:bg-indigo-950/50 border-indigo-200/70 dark:border-indigo-800/60 text-indigo-600 dark:text-indigo-400 rotate-180"
                  : "bg-background/60 dark:bg-zinc-900/60 border-zinc-200/60 dark:border-zinc-800/60 text-zinc-500 dark:text-zinc-400"
              }`}
            >
              <svg
                className="w-3.5 h-3.5"
                fill="none"
                stroke="currentColor"
                strokeWidth={2.2}
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M19.5 8.25l-7.5 7.5-7.5-7.5"
                />
              </svg>
            </span>
          </button>

          <div
            id="other-certificates-panel"
            className={`grid transition-[grid-template-rows,opacity] duration-300 ease-out ${
              isOtherOpen
                ? "grid-rows-[1fr] opacity-100"
                : "grid-rows-[0fr] opacity-0"
            }`}
          >
            <div className="overflow-hidden">
              <div className="border-t border-zinc-200/50 dark:border-zinc-800/50 divide-y divide-zinc-200/40 dark:divide-zinc-800/40 bg-background/30 dark:bg-zinc-950/20">
                {otherItems.map((item) => (
                  <MobileCertRow
                    key={item.id}
                    item={item}
                    isExpanded={expandedCertId === item.id}
                    onToggle={toggleCert}
                    isNested
                  />
                ))}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
