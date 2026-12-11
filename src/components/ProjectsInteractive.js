"use client";

import { useState } from "react";
import dynamic from "next/dynamic";

const OfflineDemoModal = dynamic(() => import("./modals/OfflineDemoModal"));

export default function ProjectsInteractive({ items }) {
  const [activeProject, setActiveProject] = useState(null);
  const [expandedIndex, setExpandedIndex] = useState(0);
  const [openedIndices, setOpenedIndices] = useState(() => new Set([0]));

  const toggleProject = (index) => {
    setOpenedIndices((prev) => {
      if (prev.has(index)) return prev;
      const next = new Set(prev);
      next.add(index);
      return next;
    });
    setExpandedIndex((prev) => (prev === index ? null : index));
  };

  const handleDemoClick = (e, item) => {
    if (item.link === "#" || !item.link) {
      e.preventDefault();
      setActiveProject({ title: item.title, github: item.github });
    }
  };

  return (
    <>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-2 md:gap-6">
        {items.map((item, index) => {
          const isExpanded = expandedIndex === index;
          const hasEverOpened = openedIndices.has(index);

          return (
            <div
              key={item.title}
              className={`group flex flex-col md:h-full bg-background-secondary border rounded-2xl md:p-5 hover:border-indigo-500/40 dark:hover:border-indigo-400/40 transition-colors duration-200 overflow-hidden ${
                isExpanded
                  ? "border-indigo-500/40 dark:border-indigo-400/40 md:border-zinc-200/70 md:dark:border-zinc-800/70"
                  : "border-zinc-200/70 dark:border-zinc-800/70"
              }`}
            >
              {/* Mobile Accordion Trigger Header (< md only) */}
              <button
                type="button"
                onClick={() => toggleProject(index)}
                aria-expanded={isExpanded}
                aria-controls={`project-panel-${index}`}
                className="md:hidden w-full px-3 py-2.5 flex items-center gap-2.5 text-left cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500/40 rounded-2xl"
              >
                {item.mobileHeader}
                <span
                  className={`w-7 h-7 rounded-full flex items-center justify-center shrink-0 border transition-all duration-200 ${
                    isExpanded
                      ? "bg-indigo-50 dark:bg-indigo-950/50 border-indigo-200/70 dark:border-indigo-800/60 text-indigo-600 dark:text-indigo-400 rotate-180"
                      : "bg-background/60 dark:bg-zinc-900/60 border-zinc-200/60 dark:border-zinc-800/60 text-zinc-500 dark:text-zinc-400"
                  }`}
                >
                  <svg
                    className="w-4 h-4"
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

              {/* Collapsible Details on Mobile (< md), Always Expanded Card Body on Desktop (md+) */}
              <div
                id={`project-panel-${index}`}
                className={`${
                  hasEverOpened ? "grid" : "hidden"
                } transition-[grid-template-rows,opacity] duration-300 ease-out md:flex md:flex-col md:flex-1 md:opacity-100 ${
                  isExpanded
                    ? "grid-rows-[1fr] opacity-100"
                    : "grid-rows-[0fr] opacity-0"
                }`}
              >
                <div className="overflow-hidden md:overflow-visible flex flex-col md:flex-1">
                  <div className="px-3 pb-3 pt-2.5 border-t border-zinc-200/50 dark:border-zinc-800/50 md:p-0 md:border-t-0 flex flex-col md:flex-1">
                    {item.cardBody}

                    {/* Actions */}
                    <div className="flex items-center justify-between border-t border-zinc-200/50 dark:border-zinc-800/50 pt-2.5 md:pt-4 mt-auto">
                      <a
                        href={item.link}
                        onClick={(e) => handleDemoClick(e, item)}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 text-sm font-semibold text-indigo-600 dark:text-indigo-400 hover:opacity-85 transition-opacity cursor-pointer"
                      >
                        Live Demo
                        <svg
                          className="w-4 h-4"
                          fill="none"
                          stroke="currentColor"
                          viewBox="0 0 24 24"
                        >
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth={2}
                            d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14"
                          />
                        </svg>
                      </a>
                      <a
                        href={item.github}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 text-sm font-semibold text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-200 transition-colors"
                      >
                        GitHub
                        <svg
                          className="w-4 h-4"
                          fill="currentColor"
                          viewBox="0 0 24 24"
                        >
                          <path
                            fillRule="evenodd"
                            clipRule="evenodd"
                            d="M12 2C6.477 2 2 6.477 2 12c0 4.42 2.865 8.166 6.839 9.489.5.092.682-.217.682-.482 0-.237-.008-.866-.013-1.7-2.782.603-3.369-1.34-3.369-1.34-.454-1.156-1.11-1.464-1.11-1.464-.908-.62.069-.608.069-.608 1.003.07 1.531 1.03 1.531 1.03.892 1.529 2.341 1.087 2.91.831.092-.646.35-1.086.636-1.336-2.22-.253-4.555-1.11-4.555-4.943 0-1.091.39-1.984 1.029-2.683-.103-.253-.446-1.27.098-2.647 0 0 .84-.269 2.75 1.025A9.564 9.564 0 0112 6.844c.85.004 1.705.115 2.504.337 1.909-1.294 2.747-1.025 2.747-1.025.546 1.377.203 2.394.1 2.647.64.699 1.028 1.592 1.028 2.683 0 3.842-2.339 4.687-4.566 4.935.359.309.678.919.678 1.852 0 1.336-.012 2.415-.012 2.743 0 .267.18.579.688.481C19.137 20.162 22 16.418 22 12c0-5.523-4.477-10-10-10z"
                          />
                        </svg>
                      </a>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {activeProject && (
        <OfflineDemoModal
          project={activeProject}
          onClose={() => setActiveProject(null)}
        />
      )}
    </>
  );
}
