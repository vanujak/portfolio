"use client";

import { useState } from "react";
import Image from "next/image";

export default function Certificates() {
  const [expandedCertId, setExpandedCertId] = useState(null);
  const [isOtherOpen, setIsOtherOpen] = useState(false);

  const toggleCert = (id) => {
    setExpandedCertId((prev) => (prev === id ? null : id));
  };
  const certificates = [
    {
      type: "Certification",
      title: "GitHub Copilot",
      issuer: "GitHub",
      date: "2026",
      credentialId: "GH-300",
      verifyLink: "https://learn.microsoft.com/api/credentials/share/en-gb/vanujak/9F285ED1EFAE223A?sharingId=3D923969759821A0",
      logoImage: "/certificates/github-copilot.svg",
      category: "AI & Developer Tools",
    },
    {
      type: "Certification",
      title: "AWS Certified Cloud Practitioner",
      issuer: "Amazon Web Services Training and Certification",
      date: "2026",
      credentialId: "CLF-C02",
      verifyLink:
        "https://www.credly.com/badges/fbc48134-e058-4abc-808f-d5e0958e9646/public_url",
      logoImage:
        "https://images.credly.com/images/00634f82-b07f-4bbd-a6bb-53de397fc3a6/image.png",
      category: "Cloud Computing",
    },
    {
      type: "Course",
      title: "Low Level System Design, Design Patterns & SOLID Principles",
      issuer: "Udemy",
      date: "2026",
      credentialId: "UC-108eaebf-7829-4316-ae35-0f2320ec9b3b",
      verifyLink:
        "https://www.udemy.com/certificate/UC-108eaebf-7829-4316-ae35-0f2320ec9b3b/",
      logoImage: "/certificates/udemy-logo.webp",
      category: "Software Engineering",
    },
    {
      type: "Course",
      title: "Namaste Node.js",
      issuer: "Namaste Dev",
      date: "2026",
      credentialId: "E8963B37961D36B32D76697DA6B",
      verifyLink: "/certificates/namasteNode.webp",
      logoImage: "/certificates/namastedev-logo.png",
      category: "Backend Development",
    },
    {
      type: "Course",
      title: "Namaste JavaScript",
      issuer: "Namaste Dev",
      date: "2026",
      credentialId: "E8963B37961D36B32D76697D84B",
      verifyLink: "/certificates/namasteJavaScript.webp",
      logoImage: "/certificates/namastedev-logo.png",
      category: "Programming",
    },
  ];

  const featuredCertifications = certificates.filter(
    (cert) => cert.type === "Certification",
  );
  const otherCertificates = certificates.filter(
    (cert) => cert.type !== "Certification",
  );

  const renderMobileCertRow = (cert, isNested = false) => {
    const isExpanded = expandedCertId === cert.credentialId;
    const panelId = `cert-panel-${cert.credentialId}`;

    return (
      <div
        key={cert.credentialId}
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
          onClick={() => toggleCert(cert.credentialId)}
          aria-expanded={isExpanded}
          aria-controls={panelId}
          className="w-full px-3 py-2.5 flex items-center gap-2.5 text-left cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500/40"
        >
          {cert.logoImage && (
            <div className="w-10 h-10 rounded-xl bg-background/60 dark:bg-zinc-900/50 border border-zinc-200/40 dark:border-zinc-800/40 p-1.5 shrink-0 flex items-center justify-center">
              <Image
                src={cert.logoImage}
                alt={`${cert.issuer} logo`}
                width={40}
                height={40}
                className="w-full h-full object-contain"
              />
            </div>
          )}

          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-1.5 mb-0.5">
              <span
                className={`shrink-0 text-[9px] font-bold uppercase tracking-wider px-1.5 py-0.5 rounded-full border ${
                  cert.type === "Certification"
                    ? "bg-indigo-50/70 dark:bg-indigo-950/50 text-indigo-600 dark:text-indigo-400 border-indigo-200/60 dark:border-indigo-900/50"
                    : "bg-zinc-100 dark:bg-zinc-800/70 text-zinc-600 dark:text-zinc-300 border-zinc-200/60 dark:border-zinc-700/50"
                }`}
              >
                {cert.type}
              </span>
              <span className="text-[11px] font-medium text-zinc-400 dark:text-zinc-500 truncate">
                {cert.date}
              </span>
            </div>
            <h3 className="text-sm font-bold text-zinc-900 dark:text-zinc-50 leading-snug line-clamp-2">
              {cert.title}
            </h3>
            <p className="text-xs text-zinc-500 dark:text-zinc-400 truncate mt-0.5">
              {cert.issuer}
            </p>
          </div>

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

        {/* Expandable Credential Metadata & Verify Link */}
        <div
          id={panelId}
          className={`grid transition-[grid-template-rows,opacity] duration-300 ease-out ${
            isExpanded
              ? "grid-rows-[1fr] opacity-100"
              : "grid-rows-[0fr] opacity-0"
          }`}
        >
          <div className="overflow-hidden">
            <div className="px-3 pb-3 pt-2 border-t border-zinc-200/40 dark:border-zinc-800/40 space-y-2">
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                <span className="text-zinc-500 dark:text-zinc-400 font-medium">
                  Category:{" "}
                  <span className="text-zinc-800 dark:text-zinc-200 font-semibold">
                    {cert.category}
                  </span>
                </span>
                <span className="text-zinc-400 dark:text-zinc-500 font-semibold">
                  Issued {cert.date}
                </span>
              </div>

              <div className="flex items-center justify-between gap-3 pt-1">
                <span
                  title={`ID: ${cert.credentialId}`}
                  className="text-[11px] font-mono text-zinc-500 dark:text-zinc-400 min-w-0 truncate"
                >
                  ID: {cert.credentialId}
                </span>
                {cert.verifyLink && (
                  <a
                    href={cert.verifyLink}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="shrink-0 text-xs font-bold text-indigo-600 dark:text-indigo-400 hover:opacity-80 transition-opacity inline-flex items-center gap-1 py-0.5 cursor-pointer"
                  >
                    Verify
                    <svg
                      className="w-3.5 h-3.5"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth={2.5}
                      viewBox="0 0 24 24"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        d="M13.5 6H5.25A2.25 2.25 0 003 8.25v10.5A2.25 2.25 0 005.25 21h10.5A2.25 2.25 0 0018 18.75V10.5m-10.5 6L21 3m0 0h-5.25M21 3v5.25"
                      />
                    </svg>
                  </a>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  };

  return (
    <section id="certificates" className="py-5 sm:py-14 lg:py-16 bg-transparent">
      <div className="max-w-6xl mx-auto px-4 sm:px-6">
        <div className="text-center max-w-2xl mx-auto mb-3.5 sm:mb-10">
          <span className="text-xs uppercase tracking-widest font-bold text-indigo-600 dark:text-indigo-400">
            Certifications
          </span>
          <h2 className="text-2xl sm:text-4xl font-bold text-zinc-900 dark:text-zinc-50 mt-1 sm:mt-1.5">
            Certifications & Courses
          </h2>
          <p className="text-zinc-600 dark:text-zinc-400 mt-1 sm:mt-2 text-sm sm:text-base">
            Verified industry certifications and specialized software engineering
            courses I have completed.
          </p>
        </div>

        {/* Mobile Accordion View (< md only) */}
        <div className="md:hidden space-y-2">
          {/* Featured Industry Certifications */}
          {featuredCertifications.map((cert) => renderMobileCertRow(cert))}

          {/* Collapsible Drawer for Other Certificates & Courses */}
          {otherCertificates.length > 0 && (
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
                <div className="flex items-center gap-2.5 min-w-0">
                  <span className="w-10 h-10 rounded-xl bg-indigo-50/70 dark:bg-indigo-950/50 border border-indigo-200/60 dark:border-indigo-900/50 flex items-center justify-center shrink-0 text-indigo-600 dark:text-indigo-400">
                    <svg
                      className="w-5 h-5"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth={1.8}
                      viewBox="0 0 24 24"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        d="M4.26 10.147a60.436 60.436 0 00-.491 6.347A48.627 48.627 0 0112 20.904a48.627 48.627 0 018.232-4.41 60.46 60.46 0 00-.491-6.347m-15.482 0a50.57 50.57 0 00-2.658-.813A59.905 59.905 0 0112 3.493a59.902 59.902 0 0110.399 5.84c-.896.248-1.783.52-2.658.814m-15.482 0A50.697 50.697 0 0112 13.489a50.702 50.702 0 017.74-3.342"
                      />
                    </svg>
                  </span>
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-bold text-zinc-900 dark:text-zinc-50 truncate">
                        Other Certificates
                      </span>
                      <span className="shrink-0 text-[10px] font-bold px-2 py-0.5 rounded-full bg-indigo-50/80 dark:bg-indigo-950/60 text-indigo-600 dark:text-indigo-400 border border-indigo-200/60 dark:border-indigo-900/50 tabular-nums">
                        {otherCertificates.length}
                      </span>
                    </div>
                    <p className="text-xs text-zinc-500 dark:text-zinc-400 truncate mt-0.5">
                      Courses · Udemy &amp; Namaste Dev
                    </p>
                  </div>
                </div>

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
                    {otherCertificates.map((cert) =>
                      renderMobileCertRow(cert, true),
                    )}
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Desktop Certificates Grid (md+ unchanged) */}
        <div className="hidden md:grid md:grid-cols-2 gap-5">
          {certificates.map((cert) => (
            <div
              key={cert.credentialId}
              className="group bg-background-secondary/50 border border-zinc-200/70 dark:border-zinc-800/70 rounded-2xl p-4 sm:p-5 hover:border-indigo-500/40 dark:hover:border-indigo-400/40 transition-colors duration-200 flex flex-col justify-between"
            >
              <div>
                {/* Header Tag / Category */}
                <div className="flex flex-wrap items-center justify-between gap-2 mb-3 sm:mb-4">
                  <div className="flex flex-wrap items-center gap-1.5 sm:gap-2 min-w-0">
                    <span
                      className={`shrink-0 text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 sm:px-2.5 sm:py-1 rounded-full border ${
                        cert.type === "Certification"
                          ? "bg-indigo-50/70 dark:bg-indigo-950/50 text-indigo-600 dark:text-indigo-400 border-indigo-200/60 dark:border-indigo-900/50"
                          : "bg-zinc-100 dark:bg-zinc-800/70 text-zinc-600 dark:text-zinc-300 border-zinc-200/60 dark:border-zinc-700/50"
                      }`}
                    >
                      {cert.type}
                    </span>
                    <span className="text-[11px] font-medium text-zinc-500 dark:text-zinc-400 truncate">
                      {cert.category}
                    </span>
                  </div>
                  <span className="shrink-0 text-xs font-semibold text-zinc-400 dark:text-zinc-500">
                    {cert.date}
                  </span>
                </div>

                <div className="flex items-center sm:items-start gap-3 sm:gap-4">
                  {cert.logoImage && (
                    <div className="w-11 h-11 sm:w-14 sm:h-14 rounded-xl bg-background/60 dark:bg-zinc-900/50 border border-zinc-200/40 dark:border-zinc-800/40 p-1.5 shrink-0 flex items-center justify-center">
                      <Image
                        src={cert.logoImage}
                        alt={`${cert.issuer} logo`}
                        width={56}
                        height={56}
                        className="w-full h-full object-contain"
                      />
                    </div>
                  )}

                  <div className="min-w-0 flex-1">
                    {/* Title */}
                    <h3 className="text-sm sm:text-base font-bold text-zinc-900 dark:text-zinc-50 leading-snug mb-1 group-hover:text-indigo-500 transition-colors">
                      {cert.title}
                    </h3>

                    {/* Issuer */}
                    <p className="text-xs sm:text-sm font-medium text-zinc-600 dark:text-zinc-400 truncate">
                      {cert.issuer}
                    </p>
                  </div>
                </div>
              </div>

              {/* ID & Link Footer */}
              <div className="mt-3.5 pt-3 border-t border-zinc-200/30 dark:border-zinc-800/30 flex items-center justify-between gap-3">
                <span
                  title={`ID: ${cert.credentialId}`}
                  className="text-[11px] font-mono text-zinc-400 dark:text-zinc-500 min-w-0 truncate"
                >
                  ID: {cert.credentialId}
                </span>
                {cert.verifyLink && (
                  <a
                    href={cert.verifyLink}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="shrink-0 text-xs font-bold text-indigo-600 dark:text-indigo-400 hover:opacity-80 transition-opacity inline-flex items-center gap-1 py-0.5 cursor-pointer"
                  >
                    Verify
                    <svg
                      className="w-3.5 h-3.5"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth={2.5}
                      viewBox="0 0 24 24"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        d="M13.5 6H5.25A2.25 2.25 0 003 8.25v10.5A2.25 2.25 0 005.25 21h10.5A2.25 2.25 0 0018 18.75V10.5m-10.5 6L21 3m0 0h-5.25M21 3v5.25"
                      />
                    </svg>
                  </a>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
