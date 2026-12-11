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
          className="text-xs text-zinc-500 dark:text-zinc-500 hover:text-zinc-800 dark:hover:text-zinc-300 transition-colors cursor-pointer focus:outline-none"
        >
          Privacy Policy
        </button>
        <button
          type="button"
          onClick={() => setActiveModal("terms")}
          className="text-xs text-zinc-500 dark:text-zinc-500 hover:text-zinc-800 dark:hover:text-zinc-300 transition-colors cursor-pointer focus:outline-none"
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
