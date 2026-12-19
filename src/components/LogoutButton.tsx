"use client";

import { useState } from "react";
import { logoutAction } from "@/app/actions";
import { clearLocalData } from "@/lib/clearLocalData";

// Clears offline data, then signs out. The sign-out runs from the click handler,
// not from a form, so it doesn't depend on the form staying on the page.
export default function LogoutButton() {
  const [busy, setBusy] = useState(false);

  async function logout() {
    if (busy) return;
    setBusy(true);
    try {
      // Give clearing at most two seconds; never block sign-out on it.
      await Promise.race([
        clearLocalData().catch((err) => console.error("Clearing local data failed:", err)),
        new Promise((resolve) => setTimeout(resolve, 2000)),
      ]);
      await logoutAction();
    } finally {
      setBusy(false);
    }
  }

  return (
    <button
      type="button"
      onClick={logout}
      disabled={busy}
      aria-label="Log out"
      title="Log out"
      className="flex h-9 w-9 items-center justify-center rounded-full text-app-text/70 hover:text-app-text disabled:opacity-60 dark:text-app-text-dark/70 dark:hover:text-app-text-dark"
    >
      <svg
        viewBox="0 0 24 24"
        className="h-5 w-5"
        fill="none"
        stroke="currentColor"
        strokeWidth={2}
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
        <path d="m16 17 5-5-5-5" />
        <path d="M21 12H9" />
      </svg>
    </button>
  );
}
