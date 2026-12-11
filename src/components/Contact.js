"use client";

import { useState, useEffect, useRef, useCallback } from "react";
import dynamic from "next/dynamic";
import { PROFILE, SOCIAL_LINKS } from "@/data/portfolio";

const LazyToastProvider = dynamic(() => import("./ToastProvider"), {
  ssr: false,
});

const CONTACT_EMAIL = PROFILE.email;
const DEFAULT_TOAST_ID = "sileo-default";

export default function Contact() {
  const socialLinks = SOCIAL_LINKS;

  const [formState, setFormState] = useState({
    name: "",
    email: "",
    message: "",
    website: "",
  });
  const [isSending, setIsSending] = useState(false);
  const [toastReady, setToastReady] = useState(false);
  const formLoadedAtRef = useRef(0);
  const toastMountedRef = useRef(false);
  const toastReadyResolversRef = useRef([]);
  const dismissTimerRef = useRef(null);

  const handleToastReady = useCallback(() => {
    toastMountedRef.current = true;
    const resolvers = toastReadyResolversRef.current;
    toastReadyResolversRef.current = [];
    for (const resolve of resolvers) {
      resolve();
    }
  }, []);

  const clearSafeDismissTimer = useCallback(() => {
    if (dismissTimerRef.current) {
      clearTimeout(dismissTimerRef.current);
      dismissTimerRef.current = null;
    }
  }, []);

  // Failsafe auto-dismiss so toasts never get stuck if Sileo's hover state misses mouseleave (e.g. touch taps)
  const scheduleSafeDismiss = useCallback(
    (sileo, toastId, durationMs) => {
      clearSafeDismissTimer();
      const targetId = toastId || DEFAULT_TOAST_ID;

      const attemptDismiss = () => {
        const canHover =
          typeof window !== "undefined" &&
          window.matchMedia("(hover: hover) and (pointer: fine)").matches;
        const hoveredToast =
          canHover && document.querySelector("[data-sileo-toast]:hover");

        if (hoveredToast) {
          dismissTimerRef.current = window.setTimeout(attemptDismiss, 750);
          return;
        }

        dismissTimerRef.current = null;
        sileo.dismiss(targetId);
      };

      dismissTimerRef.current = window.setTimeout(
        attemptDismiss,
        durationMs + 250,
      );
    },
    [clearSafeDismissTimer],
  );

  const ensureToastLoaded = () => {
    if (!toastReady) {
      setToastReady(true);
    }
  };

  const loadSileo = async () => {
    if (!toastReady) {
      setToastReady(true);
    }

    const waitForMount = toastMountedRef.current
      ? Promise.resolve()
      : new Promise((resolve) => {
          toastReadyResolversRef.current.push(resolve);
          // Safety fallback in case mount resolves before callback registration
          window.setTimeout(resolve, 600);
        });

    const [, { sileo }] = await Promise.all([
      import("./ToastProvider"),
      import("sileo"),
      waitForMount,
    ]);

    return sileo;
  };

  const copyToClipboard = async (value, label) => {
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(value);
      } else {
        const textarea = document.createElement("textarea");
        textarea.value = value;
        textarea.setAttribute("readonly", "");
        textarea.style.position = "fixed";
        textarea.style.opacity = "0";
        document.body.appendChild(textarea);
        textarea.select();
        document.execCommand("copy");
        document.body.removeChild(textarea);
      }

      const sileo = await loadSileo();
      const duration = 3200;
      const id = sileo.success({
        title: `${label} copied`,
        description: `${value} copied to your clipboard.`,
        duration,
        autopilot: { expand: 120, collapse: 2300 },
      });
      scheduleSafeDismiss(sileo, id, duration);
    } catch {
      const sileo = await loadSileo();
      const duration = 4200;
      const id = sileo.info({
        title: label,
        description: `Reach me at ${value}`,
        duration,
        autopilot: { expand: 120, collapse: 3300 },
      });
      scheduleSafeDismiss(sileo, id, duration);
    }
  };

  useEffect(() => {
    formLoadedAtRef.current = Date.now();
    return () => {
      clearSafeDismissTimer();
    };
  }, [clearSafeDismissTimer]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (isSending) return;
    setIsSending(true);

    const apiEndpoint = process.env.NEXT_PUBLIC_API_URL || "/api/contact";

    const sendMessageRequest = async () => {
      const res = await fetch(apiEndpoint, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          ...formState,
          formLoadedAt: formLoadedAtRef.current,
        }),
      });

      if (!res.ok) {
        const errData = await res.json().catch(() => ({}));
        const err = new Error(errData.error || res.statusText);
        err.status = res.status;
        console.error("Form submission failed:", err.message);
        throw err;
      }

      return res.json().catch(() => ({ success: true }));
    };

    let sileoInstance = null;
    try {
      clearSafeDismissTimer();
      sileoInstance = await loadSileo();

      await sileoInstance.promise(sendMessageRequest, {
        loading: {
          title: "Sending message",
          description: "Delivering your message to Vanuja...",
        },
        success: {
          title: "Message sent",
          description: "Thanks for reaching out! I'll get back to you soon.",
          duration: 5000,
          autopilot: { expand: 150, collapse: 4000 },
        },
        error: (err) => {
          if (err?.status === 429) {
            return {
              title: "Too many messages",
              description:
                err.message ||
                "Please wait a few minutes before sending another message.",
              duration: 5000,
              autopilot: { expand: 150, collapse: 4000 },
            };
          }
          if (err?.status === 400) {
            return {
              title: "Check your details",
              description:
                err.message ||
                "Please review your name, email, and message and try again.",
              duration: 5000,
              autopilot: { expand: 150, collapse: 4000 },
            };
          }
          return {
            title: "Couldn't send message",
            description: "Something went wrong. You can email me directly instead.",
            duration: 7000,
            autopilot: { expand: 150, collapse: 6000 },
            button: {
              title: "Email hello@vanuja.com",
              onClick: () => {
                window.location.href = `mailto:${CONTACT_EMAIL}`;
              },
            },
          };
        },
      });

      scheduleSafeDismiss(sileoInstance, DEFAULT_TOAST_ID, 5000);
      setFormState({ name: "", email: "", message: "", website: "" });
      formLoadedAtRef.current = Date.now();
    } catch (error) {
      if (sileoInstance) {
        const errorDuration =
          error?.status === 400 || error?.status === 429 ? 5000 : 7000;
        scheduleSafeDismiss(sileoInstance, DEFAULT_TOAST_ID, errorDuration);
      }
      if (!error?.status) {
        console.error("Form submission network error:", error);
      }
    } finally {
      setIsSending(false);
    }
  };

  const handleChange = (e) => {
    setFormState({
      ...formState,
      [e.target.name]: e.target.value,
    });
  };

  return (
    <section id="contact" className="cv-auto py-5 sm:py-14 lg:py-16 bg-transparent">
      {toastReady && <LazyToastProvider onReady={handleToastReady} />}
      <div className="max-w-6xl mx-auto px-4 sm:px-6">
        <div className="text-center max-w-2xl mx-auto mb-3.5 sm:mb-10">
          <span className="text-xs uppercase tracking-widest font-bold text-indigo-600 dark:text-indigo-400">
            Get In Touch
          </span>
          <h2 className="text-2xl sm:text-4xl font-bold text-zinc-900 dark:text-zinc-50 mt-1 sm:mt-1.5">
            Let&apos;s Start a Conversation
          </h2>
          <p className="text-zinc-600 dark:text-zinc-400 mt-1 sm:mt-2 text-sm sm:text-base">
            Have a project in mind, want to collaborate, or just say hello? Drop
            me a message.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 sm:gap-8 lg:gap-10">
          {/* Info Column */}
          <div className="lg:col-span-5">
            <div className="space-y-2.5 sm:space-y-8">
              <div>
                <h3 className="text-base sm:text-lg font-bold text-zinc-900 dark:text-zinc-50 mb-1 sm:mb-2">
                  Contact Information
                </h3>
                <p className="text-sm text-zinc-600 dark:text-zinc-400 max-w-xs leading-relaxed">
                  Feel free to reach out via email or connect with me on social
                  media.
                </p>
              </div>

              <div className="space-y-2 sm:space-y-4">
                <div className="flex items-center gap-3 sm:gap-4">
                  <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-full bg-indigo-50 dark:bg-indigo-950/40 border border-indigo-100/50 dark:border-indigo-900/30 flex items-center justify-center text-indigo-600 dark:text-indigo-400">
                    <svg
                      className="w-5 h-5"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                      xmlns="http://www.w3.org/2000/svg"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z"
                      />
                    </svg>
                  </div>
                  <div>
                    <div className="text-xs text-zinc-500 dark:text-zinc-400 font-bold uppercase tracking-wider">
                      Email
                    </div>
                    <div className="flex items-center gap-1.5">
                      <a
                        href={`mailto:${CONTACT_EMAIL}`}
                        className="text-sm font-semibold text-zinc-700 dark:text-zinc-300 hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors"
                      >
                        {CONTACT_EMAIL}
                      </a>
                      <button
                        type="button"
                        onPointerEnter={ensureToastLoaded}
                        onClick={() =>
                          copyToClipboard(CONTACT_EMAIL, "Email address")
                        }
                        title="Copy email address"
                        aria-label="Copy email address"
                        className="p-1 rounded-md text-zinc-400 hover:text-indigo-600 dark:text-zinc-500 dark:hover:text-indigo-400 hover:bg-zinc-100 dark:hover:bg-zinc-800/70 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500"
                      >
                        <svg
                          className="w-3.5 h-3.5"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth={2}
                          viewBox="0 0 24 24"
                          aria-hidden="true"
                        >
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            d="M15.666 3.888A2.25 2.25 0 0013.5 2.25h-3c-1.03 0-1.9.693-2.166 1.638m7.332 0c.055.194.084.4.084.612v0a.75.75 0 01-.75.75H9a.75.75 0 01-.75-.75v0c0-.212.03-.418.084-.612m7.332 0c.646.049 1.288.11 1.927.184 1.1.128 1.907 1.077 1.907 2.185V19.5a2.25 2.25 0 01-2.25 2.25H6.75A2.25 2.25 0 014.5 19.5V6.257c0-1.108.806-2.057 1.907-2.185a48.208 48.208 0 011.927-.184"
                          />
                        </svg>
                      </button>
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-3 sm:gap-4">
                  <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-full bg-indigo-50 dark:bg-indigo-950/40 border border-indigo-100/50 dark:border-indigo-900/30 flex items-center justify-center text-indigo-600 dark:text-indigo-400">
                    <svg
                      className="w-5 h-5"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                      xmlns="http://www.w3.org/2000/svg"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8"
                      />
                    </svg>
                  </div>
                  <div>
                    <div className="text-xs text-zinc-500 dark:text-zinc-400 font-bold uppercase tracking-wider">
                      Telegram
                    </div>
                    <a
                      href={PROFILE.telegramUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-sm font-semibold text-zinc-700 dark:text-zinc-300 hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors"
                    >
                      {PROFILE.telegramHandle}
                    </a>
                  </div>
                </div>

                <div className="flex items-center gap-3 sm:gap-4">
                  <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-full bg-indigo-50 dark:bg-indigo-950/40 border border-indigo-100/50 dark:border-indigo-900/30 flex items-center justify-center text-indigo-600 dark:text-indigo-400">
                    <svg
                      className="w-5 h-5"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                      xmlns="http://www.w3.org/2000/svg"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z"
                      />
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M15 11a3 3 0 11-6 0 3 3 0 016 0z"
                      />
                    </svg>
                  </div>
                  <div>
                    <div className="text-xs text-zinc-500 dark:text-zinc-400 font-bold uppercase tracking-wider">
                      Location
                    </div>
                    <div className="text-sm font-semibold text-zinc-700 dark:text-zinc-300">
                      {PROFILE.location}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Form Column */}
          <div className="lg:col-span-7 lg:row-span-2">
            <form
              onSubmit={handleSubmit}
              onFocusCapture={ensureToastLoaded}
              onPointerEnter={ensureToastLoaded}
              className="relative bg-background-secondary border border-zinc-200/70 dark:border-zinc-800/70 rounded-2xl p-3 sm:p-6 space-y-2.5 sm:space-y-4"
            >
              {/* Hidden honeypot field for automated spam bots */}
              <div
                className="absolute -left-[9999px] h-0 w-0 overflow-hidden opacity-0 pointer-events-none"
                aria-hidden="true"
              >
                <label htmlFor="website">Website</label>
                <input
                  type="text"
                  name="website"
                  id="website"
                  tabIndex={-1}
                  autoComplete="off"
                  value={formState.website}
                  onChange={handleChange}
                />
              </div>

              <div>
                <label
                  htmlFor="name"
                  className="block text-xs font-bold uppercase tracking-wider text-zinc-500 dark:text-zinc-400 mb-1 sm:mb-2"
                >
                  Name
                </label>
                <input
                  type="text"
                  name="name"
                  id="name"
                  required
                  minLength={2}
                  maxLength={100}
                  value={formState.name}
                  onChange={handleChange}
                  placeholder="John Doe"
                  className="w-full px-3.5 py-2 sm:px-4 sm:py-3 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-950 text-sm text-zinc-900 dark:text-zinc-50 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all"
                />
              </div>

              <div>
                <label
                  htmlFor="email"
                  className="block text-xs font-bold uppercase tracking-wider text-zinc-500 dark:text-zinc-400 mb-1 sm:mb-2"
                >
                  Email
                </label>
                <input
                  type="email"
                  name="email"
                  id="email"
                  required
                  maxLength={254}
                  value={formState.email}
                  onChange={handleChange}
                  placeholder="john@example.com"
                  className="w-full px-3.5 py-2 sm:px-4 sm:py-3 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-950 text-sm text-zinc-900 dark:text-zinc-50 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all"
                />
              </div>

              <div>
                <label
                  htmlFor="message"
                  className="block text-xs font-bold uppercase tracking-wider text-zinc-500 dark:text-zinc-400 mb-1 sm:mb-2"
                >
                  Message
                </label>
                <textarea
                  name="message"
                  id="message"
                  required
                  minLength={10}
                  maxLength={2000}
                  rows={4}
                  value={formState.message}
                  onChange={handleChange}
                  placeholder="Tell me about your project..."
                  className="w-full px-3.5 py-2 sm:px-4 sm:py-3 h-22 sm:h-auto rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-950 text-sm text-zinc-900 dark:text-zinc-50 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all resize-none"
                />
              </div>

              <button
                type="submit"
                disabled={isSending}
                className="w-full inline-flex items-center justify-center px-5 py-2.5 sm:px-6 sm:py-3.5 rounded-xl text-sm font-semibold text-white bg-indigo-600 hover:bg-indigo-500 transition-all shadow-md disabled:opacity-50 cursor-pointer disabled:cursor-not-allowed"
              >
                {isSending ? "Sending..." : "Send Message"}
              </button>
            </form>
          </div>

          {/* Social handles (After form & centered on mobile, bottom-left on desktop) */}
          <div className="lg:col-span-5 lg:self-end flex justify-center lg:justify-start gap-3 sm:gap-4 flex-wrap">
            {["github", "linkedin", "twitter", "instagram", "discord"].map(
              (platform) => (
                <a
                  key={platform}
                  href={socialLinks[platform]}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-10 h-10 rounded-full bg-zinc-100 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 flex items-center justify-center text-zinc-600 dark:text-zinc-400 hover:text-indigo-600 dark:hover:text-indigo-400 hover:border-indigo-100 dark:hover:border-indigo-900/50 transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500"
                  title={platform}
                >
                  <span className="sr-only">{platform}</span>
                  {platform === "github" && (
                    <svg
                      className="w-5 h-5"
                      fill="currentColor"
                      viewBox="0 0 24 24"
                      aria-hidden="true"
                    >
                      <path d="M12 2C6.477 2 2 6.477 2 12c0 4.42 2.865 8.166 6.839 9.489.5.092.682-.217.682-.482 0-.237-.008-.866-.013-1.7-2.782.603-3.369-1.34-3.369-1.34-.454-1.156-1.11-1.464-1.11-1.464-.908-.62.069-.608.069-.608 1.003.07 1.531 1.03 1.531 1.03.892 1.529 2.341 1.087 2.91.831.092-.646.35-1.086.636-1.336-2.22-.253-4.555-1.11-4.555-4.943 0-1.091.39-1.984 1.029-2.683-.103-.253-.446-1.27.098-2.647 0 0 .84-.269 2.75 1.025A9.564 9.564 0 0112 6.844c.85.004 1.705.115 2.504.337 1.909-1.294 2.747-1.025 2.747-1.025.546 1.377.203 2.394.1 2.647.64.699 1.028 1.592 1.028 2.683 0 3.842-2.339 4.687-4.566 4.935.359.309.678.919.678 1.852 0 1.336-.012 2.415-.012 2.743 0 .267.18.579.688.481C19.137 20.162 22 16.418 22 12c0-5.523-4.477-10-10-10z" />
                    </svg>
                  )}
                  {platform === "linkedin" && (
                    <svg
                      className="w-5 h-5"
                      fill="currentColor"
                      viewBox="0 0 24 24"
                      aria-hidden="true"
                    >
                      <path d="M19 0h-14c-2.761 0-5 2.239-5 5v14c0 2.761 2.239 5 5 5h14c2.762 0 5-2.239 5-5v-14c0-2.761-2.238-5-5-5zm-11 19h-3v-11h3v11zm-1.5-12.268c-.966 0-1.75-.79-1.75-1.764s.784-1.764 1.75-1.764 1.75.79 1.75 1.764-.783 1.764-1.75 1.764zm13.5 12.268h-3v-5.604c0-3.368-4-3.113-4 0v5.604h-3v-11h3v1.765c1.396-2.586 7-2.777 7 2.476v6.759z" />
                    </svg>
                  )}
                  {platform === "twitter" && (
                    <svg
                      className="w-4 h-4"
                      fill="currentColor"
                      viewBox="0 0 24 24"
                      aria-hidden="true"
                    >
                      <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
                    </svg>
                  )}
                  {platform === "instagram" && (
                    <svg
                      className="w-5 h-5"
                      fill="currentColor"
                      viewBox="0 0 24 24"
                      aria-hidden="true"
                    >
                      <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zM12 0C8.741 0 8.333.014 7.053.072 2.695.272.273 2.69.073 7.051.014 8.333 0 8.741 0 12c0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98C15.668.014 15.259 0 12 0zm0 5.838a6.162 6.162 0 100 12.324 6.162 6.162 0 000-12.324zM12 16a4 4 0 110-8 4 4 0 010 8zm6.406-11.845a1.44 1.44 0 100 2.881 1.44 1.44 0 000-2.881z" />
                    </svg>
                  )}
                  {platform === "discord" && (
                    <svg
                      className="w-5 h-5"
                      fill="currentColor"
                      viewBox="0 0 24 24"
                      aria-hidden="true"
                    >
                      <path d="M20.317 4.37a19.791 19.791 0 00-4.885-1.515.074.074 0 00-.079.037c-.21.375-.444.864-.608 1.25a18.27 18.27 0 00-5.487 0 12.64 12.64 0 00-.617-1.25.077.077 0 00-.079-.037A19.736 19.736 0 003.677 4.37a.07.07 0 00-.032.027C.533 9.046-.32 13.58.099 18.057a.082.082 0 00.031.057 19.9 19.9 0 005.993 3.03.078.078 0 00.084-.028 14.09 14.09 0 001.226-1.994.076.076 0 00-.041-.106 13.107 13.107 0 01-1.873-.894.077.077 0 01-.008-.128c.126-.093.252-.19.372-.287a.075.075 0 01.077-.011c3.92 1.793 8.18 1.793 12.061 0a.073.073 0 01.078.009c.12.099.246.195.373.289a.077.077 0 01-.006.127 12.299 12.299 0 01-1.873.894.077.077 0 00-.041.107c.36.698.772 1.362 1.225 1.993a.076.076 0 00.084.028 19.839 19.839 0 006.002-3.03.077.077 0 00.032-.054c.5-5.177-.838-9.674-3.549-13.66a.061.061 0 00-.031-.03zM8.02 15.33c-1.183 0-2.157-1.085-2.157-2.419 0-1.333.956-2.419 2.156-2.419 1.21 0 2.176 1.096 2.157 2.42 0 1.333-.956 2.418-2.156 2.418zm7.975 0c-1.183 0-2.157-1.085-2.157-2.419 0-1.333.955-2.419 2.156-2.419 1.21 0 2.176 1.096 2.157 2.42 0 1.333-.946 2.418-2.156 2.418z" />
                    </svg>
                  )}
                </a>
              ),
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
