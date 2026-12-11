"use client";

import { useEffect, useSyncExternalStore } from "react";
import { createPortal } from "react-dom";
import { Toaster } from "sileo";
import "sileo/styles.css";

const TOASTER_OFFSET = { bottom: 20 };
const TOASTER_OPTIONS = {
  roundness: 18,
  duration: 5000,
  autopilot: { expand: 150, collapse: 4000 },
};

function subscribeToTheme(callback) {
  const observer = new MutationObserver(callback);
  observer.observe(document.documentElement, {
    attributes: true,
    attributeFilter: ["class"],
  });
  return () => observer.disconnect();
}

function getThemeSnapshot() {
  return document.documentElement.classList.contains("dark") ? "dark" : "light";
}

function getServerThemeSnapshot() {
  return "light";
}

export default function ToastProvider({ onReady }) {
  const theme = useSyncExternalStore(
    subscribeToTheme,
    getThemeSnapshot,
    getServerThemeSnapshot,
  );

  useEffect(() => {
    onReady?.();
  }, [onReady]);

  if (typeof document === "undefined") return null;

  return createPortal(
    <Toaster
      position="bottom-center"
      theme={theme}
      offset={TOASTER_OFFSET}
      options={TOASTER_OPTIONS}
    />,
    document.body,
  );
}
