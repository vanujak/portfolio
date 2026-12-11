"use client";

import { useState, useEffect } from "react";

export default function HeroTerminalSlot({ children }) {
  const [TerminalComponent, setTerminalComponent] = useState(null);

  useEffect(() => {
    let active = true;
    const mql = window.matchMedia("(min-width: 1024px)");

    const maybeLoad = (matches) => {
      if (matches) {
        import("./HeroTerminal").then((mod) => {
          if (active) {
            setTerminalComponent(() => mod.default);
          }
        });
      }
    };

    maybeLoad(mql.matches);
    const handleChange = (e) => maybeLoad(e.matches);
    mql.addEventListener("change", handleChange);
    return () => {
      active = false;
      mql.removeEventListener("change", handleChange);
    };
  }, []);

  if (!TerminalComponent) {
    return children;
  }

  return <TerminalComponent />;
}
