"use client";

import { createPortal } from "react-dom";
import { useModalFocusTrap } from "@/lib/useModalFocusTrap";

export default function Modal({
  isOpen,
  onClose,
  labelledBy,
  panelClassName = "",
  children,
}) {
  const dialogRef = useModalFocusTrap(Boolean(isOpen), onClose);

  if (!isOpen || typeof document === "undefined") return null;

  return createPortal(
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby={labelledBy}
      className="fixed inset-0 z-[70] bg-black/60 backdrop-blur-md flex items-center justify-center p-4"
    >
      <div className="absolute inset-0" onClick={onClose} aria-hidden="true" />

      <div
        ref={dialogRef}
        tabIndex={-1}
        className={`relative z-10 bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-2xl w-full p-6 sm:p-8 shadow-2xl flex flex-col focus:outline-none animate-fade-in ${panelClassName}`}
      >
        {children}
      </div>
    </div>,
    document.body,
  );
}
