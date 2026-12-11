"use client";

import { useState } from "react";
import dynamic from "next/dynamic";

const FooterLegalModal = dynamic(() => import("./modals/FooterLegalModal"));

export default function FooterLegalButtons() {
  const [activeModal, setActiveModal] = useState(null);

  return (
    <>
      <div className="flex gap-6">
        <button
          type="button"
          onClick={() => setActiveModal("privacy")}
          className="text-xs text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-200 transition-colors cursor-pointer rounded-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500"
        >
          Privacy Policy
        </button>
        <button
          type="button"
          onClick={() => setActiveModal("terms")}
          className="text-xs text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-200 transition-colors cursor-pointer rounded-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500"
        >
          Terms of Use
        </button>
      </div>

      {activeModal && (
        <FooterLegalModal
          activeModal={activeModal}
          onClose={() => setActiveModal(null)}
        />
      )}
    </>
  );
}
