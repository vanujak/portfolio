"use client";

import { useSyncExternalStore } from "react";
import { Toaster } from "sileo";
import "sileo/styles.css";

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

export default function ToastProvider() {
  const theme = useSyncExternalStore(
    subscribeToTheme,
    getThemeSnapshot,
    getServerThemeSnapshot,
  );

  return (
    <Toaster
      position="bottom-center"
      theme={theme}
      offset={{ bottom: 20 }}
      options={{
        roundness: 18,
        duration: 6000,
        autopilot: { expand: 150, collapse: 5000 },
      }}
    />
  );
}
