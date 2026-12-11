"use client";

import { useEffect } from "react";

export default function FooterLegalModal({ activeModal, onClose }) {
  useEffect(() => {
    if (!activeModal) return;
    document.body.style.overflow = "hidden";
    const handleKeyDown = (e) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [activeModal, onClose]);

  if (!activeModal) return null;

  const title = activeModal === "privacy" ? "Privacy Policy" : "Terms of Use";

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={title}
      className="fixed inset-0 z-50 bg-black/60 backdrop-blur-md flex items-center justify-center p-4 animate-fade-in"
    >
      <div className="absolute inset-0" onClick={onClose} />

      <div className="relative z-10 bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-2xl max-w-lg w-full p-6 sm:p-8 shadow-2xl flex flex-col h-full max-h-[85vh]">
        <div className="flex items-center justify-between border-b border-zinc-200 dark:border-zinc-800 pb-4 mb-5 flex-shrink-0">
          <h3 className="text-lg font-bold text-zinc-900 dark:text-zinc-50">
            {title}
          </h3>
          <button
            type="button"
            onClick={onClose}
            className="text-zinc-400 hover:text-zinc-600 dark:hover:text-zinc-200 transition-colors cursor-pointer focus:outline-none"
            aria-label="Close modal"
          >
            <svg
              className="w-5 h-5"
              fill="none"
              stroke="currentColor"
              strokeWidth={2}
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M6 18L18 6M6 6l12 12"
              />
            </svg>
          </button>
        </div>

        <div className="flex-grow overflow-y-auto space-y-4 pr-1 text-sm text-zinc-600 dark:text-zinc-400 leading-relaxed custom-scrollbar select-text">
          {activeModal === "privacy" ? (
            <>
              <p className="font-semibold text-zinc-800 dark:text-zinc-200">
                Effective Date: December 11, 2026
              </p>
              <p>
                This portfolio website is built with Next.js and Tailwind CSS. I
                collect only the minimal information necessary to handle direct
                inquiries and protect the site from abuse.
              </p>

              <h4 className="font-bold text-zinc-800 dark:text-zinc-200 mt-4">
                1. No Tracking Cookies or Ad Pixels
              </h4>
              <p>
                This site does not set advertising cookies, marketing tags, or
                cross-site tracking pixels. Your light/dark theme choice is
                stored locally in your browser&apos;s{" "}
                <code className="font-mono text-xs">localStorage</code> and
                never sent to a server.
              </p>

              <h4 className="font-bold text-zinc-800 dark:text-zinc-200 mt-4">
                2. Contact Form Submissions
              </h4>
              <p>
                When you voluntarily submit the contact form, your name, email
                address, and message are sent over HTTPS to this site&apos;s
                server and forwarded via iCloud+ SMTP solely so I can read and
                respond to your inquiry. Your IP address is processed
                temporarily in memory for rate limiting and anti-spam
                protection, and contact details are never sold or shared for
                marketing.
              </p>

              <h4 className="font-bold text-zinc-800 dark:text-zinc-200 mt-4">
                3. Public Coding Metrics
              </h4>
              <p>
                GitHub and LeetCode activity statistics are fetched server-side
                from public profile endpoints with short-lived caching. Viewing
                these metrics does not transmit visitor personal information to
                those platforms.
              </p>

              <h4 className="font-bold text-zinc-800 dark:text-zinc-200 mt-4">
                4. External Links
              </h4>
              <p>
                Outbound links to third-party services (such as GitHub,
                LinkedIn, X, Telegram, Credly, and Udemy) are governed by the
                privacy policies of those respective platforms once you leave
                this site.
              </p>
            </>
          ) : (
            <>
              <p className="font-semibold text-zinc-800 dark:text-zinc-200">
                Last Updated: December 11, 2026
              </p>
              <p>
                By accessing and exploring this portfolio, you agree to comply
                with and be bound by the following terms and guidelines.
              </p>

              <h4 className="font-bold text-zinc-800 dark:text-zinc-200 mt-4">
                1. Code &amp; Intellectual Property License
              </h4>
              <p>
                The codebase for this portfolio is open-source under the MIT
                License. You are permitted to reference the code, clone the
                repository, or use sections of the layout for building your own
                personal website.
              </p>

              <h4 className="font-bold text-zinc-800 dark:text-zinc-200 mt-4">
                2. Accuracy of Credentials
              </h4>
              <p>
                All technical skills, academic details, projects, and
                certifications shown on this site represent my authentic
                professional accomplishments, projects, and coursework history.
              </p>

              <h4 className="font-bold text-zinc-800 dark:text-zinc-200 mt-4">
                3. Limitation of Liability
              </h4>
              <p>
                This website is provided for informational and showcase purposes
                on an &ldquo;as-is&rdquo; basis, without any warranties or
                guarantees of uptime or software consistency.
              </p>
            </>
          )}
        </div>

        <div className="border-t border-zinc-200 dark:border-zinc-800 pt-4 mt-5 flex justify-end flex-shrink-0">
          <button
            type="button"
            onClick={onClose}
            className="px-6 py-2.5 rounded-xl bg-zinc-100 hover:bg-zinc-200 dark:bg-zinc-900 dark:hover:bg-zinc-800 text-zinc-700 dark:text-zinc-300 font-bold text-sm transition-colors cursor-pointer focus:outline-none"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
}
