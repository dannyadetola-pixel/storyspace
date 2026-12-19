"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

export default function FavoriteButton({ bookId }: { bookId: string }) {
  const [favorited, setFavorited] = useState<boolean | null>(null);
  const [signedIn, setSignedIn] = useState(true);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    fetch(`/api/books/${bookId}/favorite`, { cache: "no-store" })
      .then((r) => r.json())
      .then((data) => {
        setSignedIn(data.signedIn);
        setFavorited(data.favorited);
      })
      .catch(() => setFavorited(false));
  }, [bookId]);

  async function toggle() {
    setBusy(true);
    const res = await fetch(`/api/books/${bookId}/favorite`, { method: "POST" });
    const data = await res.json().catch(() => null);
    setBusy(false);
    if (res.ok && data) setFavorited(data.favorited);
  }

  if (favorited === null) return null;

  if (!signedIn) {
    return (
      <Link
        href="/login"
        className="rounded-full border border-black/10 px-4 py-1.5 text-sm font-medium text-app-text dark:border-white/15 dark:text-app-text-dark"
      >
        Log in to save
      </Link>
    );
  }

  return (
    <button
      type="button"
      onClick={toggle}
      disabled={busy}
      className="rounded-full border border-black/10 px-4 py-1.5 text-sm font-medium text-app-text disabled:opacity-60 dark:border-white/15 dark:text-app-text-dark"
    >
      {favorited ? "Saved to library" : "Save to library"}
    </button>
  );
}
