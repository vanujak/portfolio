"use client";

import { useState, useEffect, useRef } from "react";
import { HERO_CONTENT, PROFILE, SKILL_CATEGORIES } from "@/data/portfolio";

const INITIAL_HISTORY = [
  { text: `${PROFILE.terminalHost}:~$ whoami`, type: "command" },
  { type: "banner" },
  {
    text: "Type 'help' or click a command below to explore.",
    type: "info",
  },
];

const SKILLS_SUMMARY = SKILL_CATEGORIES.map(
  (category) =>
    `${category.terminalLabel} : ${category.skills.map((s) => s.name).join(", ")}`,
).join("\n");

export const QUICK_COMMANDS = [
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

const SECTION_TARGETS = {
  about: "#about",
  experience: "#experience",
  projects: "#projects",
  certifications: "#certificates",
  certificates: "#certificates",
  certs: "#certificates",
  activity: "#coding-stats",
  stats: "#coding-stats",
  skills: "#skills",
  contact: "#contact",
};

const AUTOCOMPLETE_COMMANDS = [
  ...QUICK_COMMANDS,
  "open about",
  "open experience",
  "open projects",
  "open certs",
  "open stats",
  "open skills",
  "open contact",
];

export default function HeroTerminal() {
  const inputRef = useRef(null);
  const logsRef = useRef(null);
  const isInitialMount = useRef(true);

  const [input, setInput] = useState("");
  const [history, setHistory] = useState(INITIAL_HISTORY);
  const [commandHistory, setCommandHistory] = useState(["whoami"]);
  const [historyIndex, setHistoryIndex] = useState(-1);

  // Auto-scroll ONLY the terminal log container when new commands are added
  useEffect(() => {
    if (isInitialMount.current) {
      isInitialMount.current = false;
      return;
    }
    if (logsRef.current) {
      logsRef.current.scrollTop = logsRef.current.scrollHeight;
    }
  }, [history]);

  const handleCommand = (cmd) => {
    const cleanCmd = cmd.trim().toLowerCase();
    let reply = "";
    let customEntry = null;

    if (cleanCmd === "help") {
      reply =
        "Available commands:\n" +
        "  [whoami]          - Display profile & system summary banner\n" +
        "  [about]           - Detailed background & academic journey\n" +
        "  [skills]          - DevOps, Cloud, and Backend tech stack\n" +
        "  [projects]        - Featured engineering projects\n" +
        "  [contact]         - Direct communication channels\n" +
        "  [cv]              - Open my CV / resume (PDF)\n" +
        "  [open <section>]  - Jump to section (about, experience, projects, certs, stats, skills, contact)\n" +
        "  [secret]          - Fun trivia!\n" +
        "  [clear]           - Clear terminal screen (or press Ctrl+L)\n" +
        "Tips: Press Tab to autocomplete, Up/Down for history, Esc to unfocus.";
    } else if (
      cleanCmd === "whoami" ||
      cleanCmd === "whoami --summary" ||
      cleanCmd === "banner"
    ) {
      customEntry = { type: "banner" };
    } else if (cleanCmd === "about") {
      reply =
        `${PROFILE.name}\n` +
        `Computer Engineering undergraduate at the ${PROFILE.university}, Galle.\n` +
        "Passionate about DevOps, automated cloud infrastructure, CI/CD, and MLOps pipelines—focusing on streamlining software delivery from commit to production.";
    } else if (cleanCmd === "skills") {
      reply = SKILLS_SUMMARY;
    } else if (cleanCmd === "projects") {
      reply =
        "1. EasyCase - Case Management Portal (MERN, Docker, Jenkins, Terraform/Ansible)\n" +
        "2. ScaleLab - Distributed System Simulator (Next.js, NestJS, WebSockets)\n" +
        "3. SayIDo   - Mobile Vendor Directory (React Native, Expo, GraphQL)";
    } else if (cleanCmd === "contact") {
      reply =
        `Email    : ${PROFILE.email}\n` +
        `Telegram : t.me/vanujak (${PROFILE.telegramHandle})\n` +
        `Discord  : ${PROFILE.discordHandle}`;
    } else if (cleanCmd === "cv" || cleanCmd === "resume") {
      window.open(PROFILE.cvUrl, "_blank", "noopener,noreferrer");
      reply = `Opening ${PROFILE.cvUrl} in a new tab...`;
    } else if (cleanCmd === "secret") {
      reply =
        "Law & Code: Did you know? Vanuja is also studying Law! He is on hold at Sri Lanka Law College, balancing software architectures with legal frameworks.";
    } else if (cleanCmd.startsWith("open ") || cleanCmd.startsWith("cd ")) {
      const targetKey = cleanCmd.replace(/^(open|cd)\s+/, "").replace(/^#/, "").trim();
      const selector = SECTION_TARGETS[targetKey];
      if (selector) {
        const prefersReduced =
          typeof window !== "undefined" &&
          window.matchMedia("(prefers-reduced-motion: reduce)").matches;
        document
          .querySelector(selector)
          ?.scrollIntoView({ behavior: prefersReduced ? "auto" : "smooth" });
        inputRef.current?.blur();
        reply = `Navigating to ${selector}...`;
      } else {
        reply = `Unknown section '${targetKey}'. Try: about, experience, projects, certs, stats, skills, contact.`;
      }
    } else if (cleanCmd === "clear") {
      setHistory([]);
      setInput("");
      setHistoryIndex(-1);
      return;
    } else if (cleanCmd === "") {
      reply = "";
    } else {
      reply = `Command not found: '${cmd}'. Type 'help' or click a command chip below.`;
    }

    setHistory((prev) => [
      ...prev,
      { text: `${PROFILE.terminalHost}:~$ ${cmd}`, type: "command" },
      ...(customEntry ? [customEntry] : []),
      ...(reply ? [{ text: reply, type: "output" }] : []),
    ]);

    if (cmd.trim()) {
      setCommandHistory((prev) => [...prev, cmd]);
    }
    setHistoryIndex(-1);
    setInput("");
  };

  const handleKeyDown = (e) => {
    if (e.key === "Escape") {
      inputRef.current?.blur();
      return;
    }

    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "l") {
      e.preventDefault();
      setHistory([]);
      setInput("");
      setHistoryIndex(-1);
      return;
    }

    if (e.key === "Tab") {
      const prefix = input.trim().toLowerCase();
      if (!prefix) return;
      const matches = AUTOCOMPLETE_COMMANDS.filter((c) =>
        c.startsWith(prefix),
      );
      if (matches.length === 1) {
        e.preventDefault();
        setInput(matches[0]);
      } else if (matches.length > 1) {
        e.preventDefault();
        // Expand to longest shared prefix
        let shared = matches[0];
        for (const m of matches.slice(1)) {
          while (!m.startsWith(shared)) {
            shared = shared.slice(0, -1);
          }
        }
        if (shared.length > prefix.length) {
          setInput(shared);
        }
      }
      return;
    }

    if (e.key === "ArrowUp") {
      e.preventDefault();
      if (commandHistory.length === 0) return;

      const nextIndex =
        historyIndex === -1
          ? commandHistory.length - 1
          : Math.max(0, historyIndex - 1);
      setHistoryIndex(nextIndex);
      setInput(commandHistory[nextIndex]);
    } else if (e.key === "ArrowDown") {
      e.preventDefault();
      if (commandHistory.length === 0) return;
      if (historyIndex === -1) return;

      const nextIndex = historyIndex + 1;
      if (nextIndex >= commandHistory.length) {
        setHistoryIndex(-1);
        setInput("");
      } else {
        setHistoryIndex(nextIndex);
        setInput(commandHistory[nextIndex]);
      }
    }
  };

  const focusInput = () => {
    inputRef.current?.focus({ preventScroll: true });
  };

  return (
    <div
      onClick={focusInput}
      className="w-full h-[530px] rounded-2xl bg-zinc-950 border border-zinc-800/90 shadow-2xl flex flex-col overflow-hidden text-left font-mono text-sm text-zinc-300 select-none cursor-text relative"
    >
      {/* Terminal Window Header Bar */}
      <div className="h-10 w-full bg-zinc-900/95 border-b border-zinc-800 px-4 flex items-center justify-between flex-shrink-0">
        <div className="flex items-center gap-2">
          <span className="w-3 h-3 rounded-full bg-rose-500/80" aria-hidden="true" />
          <span className="w-3 h-3 rounded-full bg-amber-500/80" aria-hidden="true" />
          <span className="w-3 h-3 rounded-full bg-emerald-500/80" aria-hidden="true" />
          <span className="ml-2 text-xs text-zinc-400 font-medium">
            bash — {PROFILE.terminalHost}: ~
          </span>
        </div>

        <div className="flex items-center gap-2 text-[11px] text-emerald-400 bg-emerald-950/50 border border-emerald-800/50 px-2.5 py-0.5 rounded-full">
          <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" aria-hidden="true" />
          SSH Connected
        </div>
      </div>

      {/* Terminal Logs Scrollable Area */}
      <div
        ref={logsRef}
        role="log"
        aria-live="polite"
        aria-relevant="additions"
        aria-label="Interactive terminal output"
        className="flex-grow p-6 overflow-y-auto space-y-3 select-text custom-scrollbar"
      >
        {history.map((log, idx) => {
          if (log.type === "banner") {
            return (
              <div
                key={idx}
                className="py-1 pl-3 border-l-2 border-emerald-500/60 space-y-2 max-w-3xl"
              >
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
            );
          }

          return (
            <div
              key={idx}
              className={`whitespace-pre-wrap leading-relaxed ${
                log.type === "info"
                  ? "text-zinc-400 font-medium text-xs"
                  : log.type === "command"
                    ? "text-emerald-400 font-bold"
                    : "text-zinc-100"
              }`}
            >
              {log.text}
            </div>
          );
        })}
      </div>

      {/* Interactive Quick-Command Chips Bar */}
      <div
        onClick={(e) => e.stopPropagation()}
        className="px-4 py-2 bg-zinc-900/60 border-t border-zinc-800/80 flex items-center gap-1.5 flex-wrap flex-shrink-0"
      >
        <span className="text-[11px] text-zinc-400 mr-1 select-none">
          Quick run:
        </span>
        {QUICK_COMMANDS.map((cmd) => (
          <button
            key={cmd}
            type="button"
            onClick={() => {
              handleCommand(cmd);
              focusInput();
            }}
            className="px-2 py-0.5 rounded-md text-xs font-mono bg-zinc-900 hover:bg-emerald-950/60 text-zinc-200 hover:text-emerald-300 border border-zinc-800 hover:border-emerald-500/40 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400"
          >
            {cmd}
          </button>
        ))}
      </div>

      {/* Terminal Prompt Input Line */}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          handleCommand(input);
        }}
        className="h-11 w-full bg-zinc-950 border-t border-zinc-800/80 px-4 flex items-center gap-2 flex-shrink-0"
      >
        <span className="text-emerald-400 font-bold flex-shrink-0 select-none" aria-hidden="true">
          {PROFILE.terminalHost}:~$
        </span>
        <div className="relative flex-grow flex items-center">
          {input.length === 0 && (
            <span
              className="w-2 h-4 bg-emerald-400 animate-pulse mr-2 flex-shrink-0 pointer-events-none"
              aria-hidden="true"
            />
          )}
          <input
            ref={inputRef}
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={handleKeyDown}
            aria-label="Terminal command input"
            placeholder="type a command (e.g. 'help', 'projects', 'open skills')..."
            className={`w-full bg-transparent text-zinc-50 placeholder:text-zinc-500 focus:outline-none border-none selection:bg-emerald-500/30 ${
              input.length === 0 ? "caret-transparent" : "caret-emerald-400"
            }`}
            autoComplete="off"
            autoCorrect="off"
            autoCapitalize="off"
            spellCheck="false"
          />
        </div>
      </form>
    </div>
  );
}
