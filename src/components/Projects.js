'use client';

import { useState, useEffect } from "react";
import Image from "next/image";

export default function Projects() {
  const [activeProject, setActiveProject] = useState(null);
  const [expandedIndex, setExpandedIndex] = useState(0);

  const toggleProject = (index) => {
    setExpandedIndex((prev) => (prev === index ? null : index));
  };

  const projects = [
    {
      title: "EasyCase",
      image: "/projects/easycase.png",
      description:
        "A full-stack case management system featuring legal workflows and client data management. Fully containerized with Docker, automated via a Jenkins CI/CD pipeline, and provisioned with Terraform & Ansible.",
      tags: [
        "MongoDB",
        "Express",
        "React",
        "Node.js",
        "Docker",
        "Terraform",
        "Ansible",
        "Jenkins",
      ],
      link: "https://easycase.site",
      github: "https://github.com/vanujak/easycasecicd.git",
    },
    {
      title: "ScaleLab",
      image: "/projects/scalelab.png",
      description:
        "A distributed systems simulation platform for designing custom system topologies, executing traffic simulations, and rendering WebSocket-based real-time system monitoring metrics.",
      tags: [
        "Next.js",
        "TypeScript",
        "Tailwind CSS",
        "NestJS",
        "WebSockets",
        "JWT/OAuth",
      ],
      link: "#",
      github: "https://github.com/vanujak",
    },
    {
      title: "SayIDo",
      image: "/projects/sayido.png",
      description:
        "A mobile wedding directory application enabling vendors to manage profiles, bookings, and reservations. Features robust JWT/GraphQL authentication and a real-time chat interface.",
      tags: ["React Native", "Expo", "TypeScript", "GraphQL", "WebSockets"],
      link: "#",
      github: "https://github.com/vanujak",
    },
  ];

  // Prevent background scrolling when modal is active
  useEffect(() => {
    if (activeProject) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "";
    }
    return () => {
      document.body.style.overflow = "";
    };
  }, [activeProject]);

  const handleDemoClick = (e, project) => {
    if (project.link === "#" || !project.link) {
      e.preventDefault();
      setActiveProject(project);
    }
  };

  return (
    <section id="projects" className="py-5 sm:py-14 lg:py-16 bg-transparent">
      <div className="max-w-6xl mx-auto px-4 sm:px-6">
        <div className="text-center max-w-2xl mx-auto mb-3.5 sm:mb-10">
          <span className="text-xs uppercase tracking-widest font-bold text-indigo-600 dark:text-indigo-400">
            My Portfolio
          </span>
          <h2 className="text-2xl sm:text-4xl font-bold text-zinc-900 dark:text-zinc-50 mt-1 sm:mt-1.5">
            Featured Projects
          </h2>
          <p className="text-zinc-600 dark:text-zinc-400 mt-1 sm:mt-2 text-sm sm:text-base">
            A selection of my recent works. Each project represents different
            engineering challenges and how they were solved.
          </p>
        </div>

        {/* Projects Grid (Accordion on mobile < md, full card grid on md+) */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-2 md:gap-6">
          {projects.map((project, index) => {
            const isExpanded = expandedIndex === index;
            const previewTags = project.tags.slice(0, 3).join(" · ");
            const extraTagCount = Math.max(0, project.tags.length - 3);

            return (
              <div
                key={project.title}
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
                  {/* Compact Thumbnail */}
                  <div className="w-14 h-11 rounded-lg bg-background dark:bg-zinc-900/50 border border-zinc-200/50 dark:border-zinc-800/50 relative overflow-hidden shrink-0 flex items-center justify-center">
                    {project.image ? (
                      <Image
                        src={project.image}
                        alt={project.title}
                        fill
                        className="object-cover"
                      />
                    ) : (
                      <svg
                        className="w-5 h-5 text-indigo-500/60 dark:text-indigo-400/40"
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={1.5}
                          d="M8 9l3 3-3 3m5 0h3M5 20h14a2 2 0 002-2V6a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"
                        />
                      </svg>
                    )}
                  </div>

                  {/* Title & Compact Stack Preview */}
                  <div className="min-w-0 flex-1">
                    <h3 className="text-base font-bold text-zinc-900 dark:text-zinc-50 leading-snug truncate">
                      {project.title}
                    </h3>
                    <p className="text-xs text-zinc-500 dark:text-zinc-400 truncate mt-0.5">
                      {previewTags}
                      {extraTagCount > 0 ? ` +${extraTagCount}` : ""}
                    </p>
                  </div>

                  {/* Chevron Indicator */}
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
                  className={`grid transition-[grid-template-rows,opacity] duration-300 ease-out md:flex md:flex-col md:flex-1 md:opacity-100 ${
                    isExpanded
                      ? "grid-rows-[1fr] opacity-100"
                      : "grid-rows-[0fr] opacity-0"
                  }`}
                >
                  <div className="overflow-hidden md:overflow-visible flex flex-col md:flex-1">
                    <div className="px-3 pb-3 pt-2.5 border-t border-zinc-200/50 dark:border-zinc-800/50 md:p-0 md:border-t-0 flex flex-col md:flex-1">
                      {/* Card visual header */}
                      <div className="h-32 sm:h-40 w-full bg-background dark:bg-zinc-900/50 rounded-xl mb-2.5 sm:mb-4 flex items-center justify-center relative overflow-hidden border border-zinc-200/50 dark:border-zinc-800/50">
                        {project.image ? (
                          <Image
                            src={project.image}
                            alt={project.title}
                            fill
                            className="object-cover"
                          />
                        ) : (
                          <>
                            {/* Decorative coding icon */}
                            <svg
                              className="w-12 h-12 text-indigo-500/60 dark:text-indigo-400/40"
                              fill="none"
                              stroke="currentColor"
                              viewBox="0 0 24 24"
                              xmlns="http://www.w3.org/2000/svg"
                            >
                              <path
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                strokeWidth={1.5}
                                d="M8 9l3 3-3 3m5 0h3M5 20h14a2 2 0 002-2V6a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"
                              />
                            </svg>
                          </>
                        )}
                      </div>

                      {/* Desktop Title (mobile displays title in accordion header) */}
                      <h3 className="hidden md:block text-xl font-bold text-zinc-900 dark:text-zinc-50 mb-2">
                        {project.title}
                      </h3>

                      {/* Description */}
                      <p className="text-zinc-600 dark:text-zinc-400 text-sm leading-relaxed mb-2.5 md:mb-4 md:flex-grow">
                        {project.description}
                      </p>

                      {/* Tags */}
                      <div className="flex flex-wrap gap-1.5 mb-2.5 md:mb-4">
                        {project.tags.map((tag, tIndex) => (
                          <span
                            key={tIndex}
                            className="text-xs font-semibold text-zinc-600 dark:text-zinc-400 bg-zinc-200/50 dark:bg-zinc-800/80 px-2.5 py-1 rounded-full"
                          >
                            {tag}
                          </span>
                        ))}
                      </div>

                      {/* Actions */}
                      <div className="flex items-center justify-between border-t border-zinc-200/50 dark:border-zinc-800/50 pt-2.5 md:pt-4 mt-auto">
                        <a
                          href={project.link}
                          onClick={(e) => handleDemoClick(e, project)}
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
                            xmlns="http://www.w3.org/2000/svg"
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
                          href={project.github}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1.5 text-sm font-semibold text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-200 transition-colors"
                        >
                          GitHub
                          <svg
                            className="w-4 h-4"
                            fill="currentColor"
                            viewBox="0 0 24 24"
                            xmlns="http://www.w3.org/2000/svg"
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
      </div>

      {/* Pop-up Banner Modal when Live Demo is Offline */}
      {activeProject && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-md flex items-center justify-center p-4 animate-fade-in">
          {/* Modal overlay dismiss */}
          <div className="absolute inset-0" onClick={() => setActiveProject(null)} />

          {/* Banner content */}
          <div className="relative z-10 bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-2xl max-w-md w-full p-6 sm:p-8 shadow-2xl flex flex-col items-center text-center">
            <div className="w-12 h-12 rounded-xl bg-amber-50 dark:bg-amber-950/40 border border-amber-200/60 dark:border-amber-900/40 flex items-center justify-center text-amber-600 dark:text-amber-400 mb-4">
              <svg className="w-6 h-6" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v3.75m-9.303 3.376c-.866 1.5.217 3.374 1.948 3.374h14.71c1.73 0 2.813-1.874 1.948-3.374L13.949 3.378c-.866-1.5-3.032-1.5-3.898 0L2.697 16.126zM12 15.75h.007v.008H12v-.008z" />
              </svg>
            </div>

            <h3 className="text-lg font-bold text-zinc-900 dark:text-zinc-50 mb-2">
              Live Demo Offline
            </h3>

            <p className="text-sm text-zinc-600 dark:text-zinc-400 leading-relaxed mb-6">
              We apologize, but a live demo server is not currently hosting <strong className="text-zinc-900 dark:text-zinc-200">{activeProject.title}</strong>. 
              You can view the full codebase, infrastructure deployment scripts, and configuration steps directly on GitHub!
            </p>

            <div className="flex flex-col sm:flex-row gap-2.5 w-full">
              <a
                href={activeProject.github}
                target="_blank"
                rel="noopener noreferrer"
                className="flex-grow inline-flex items-center justify-center gap-1.5 bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs px-5 py-3 rounded-xl shadow-xs transition-colors cursor-pointer"
                onClick={() => setActiveProject(null)}
              >
                Go to GitHub Repo
                <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24">
                  <path fillRule="evenodd" clipRule="evenodd" d="M12 2C6.477 2 2 6.477 2 12c0 4.42 2.865 8.166 6.839 9.489.5.092.682-.217.682-.482 0-.237-.008-.866-.013-1.7-2.782.603-3.369-1.34-3.369-1.34-.454-1.156-1.11-1.464-1.11-1.464-.908-.62.069-.608.069-.608 1.003.07 1.531 1.03 1.531 1.03.892 1.529 2.341 1.087 2.91.831.092-.646.35-1.086.636-1.336-2.22-.253-4.555-1.11-4.555-4.943 0-1.091.39-1.984 1.029-2.683-.103-.253-.446-1.27.098-2.647 0 0 .84-.269 2.75 1.025A9.564 9.564 0 0112 6.844c.85.004 1.705.115 2.504.337 1.909-1.294 2.747-1.025 2.747-1.025.546 1.377.203 2.394.1 2.647.64.699 1.028 1.592 1.028 2.683 0 3.842-2.339 4.687-4.566 4.935.359.309.678.919.678 1.852 0 1.336-.012 2.415-.012 2.743 0 .267.18.579.688.481C19.137 20.162 22 16.418 22 12c0-5.523-4.477-10-10-10z" />
              </svg>
              </a>
              <button
                onClick={() => setActiveProject(null)}
                className="inline-flex items-center justify-center bg-zinc-100 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 text-zinc-700 dark:text-zinc-300 font-bold text-xs px-5 py-3 rounded-xl hover:bg-zinc-200 dark:hover:bg-zinc-700 transition-colors cursor-pointer"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
