import Link from "next/link";
import type { ReactNode } from "react";
import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { toProxyUrl } from "@/lib/media";
import Avatar from "@/components/Avatar";
import VerifiedBadge from "@/components/VerifiedBadge";
import OfflineLibrary from "@/components/OfflineLibrary";

export const dynamic = "force-dynamic";

type BookLite = {
  id: string;
  title: string;
  coverUrl: string | null;
  genre: string | null;
  user: { username: string; isVerified: boolean };
};

type Creator = {
  userId: string;
  username: string;
  avatarUrl: string | null;
  isVerified: boolean;
  booksRead: Set<string>;
  unlocks: number;
};

function Section({
  title,
  children,
  empty,
}: {
  title: string;
  children: ReactNode;
  empty?: string;
}) {
  return (
    <section className="space-y-3">
      <h2 className="text-sm font-medium uppercase tracking-wide text-app-text/50 dark:text-app-text-dark/50">
        {title}
      </h2>
      {children || (
        <p className="text-sm text-app-text/60 dark:text-app-text-dark/60">{empty}</p>
      )}
    </section>
  );
}

function BookRow({ book, note }: { book: BookLite; note?: string }) {
  const cover = toProxyUrl(book.coverUrl);
  return (
    <Link
      href={`/books/${book.id}`}
      className="flex items-center gap-3 rounded-2xl border border-black/5 bg-app-surface p-3 hover:opacity-90 dark:border-white/10 dark:bg-app-surface-dark"
    >
      <div className="h-16 w-11 shrink-0 overflow-hidden rounded-md bg-gradient-to-br from-app-primary to-app-secondary">
        {cover && (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={cover} alt="" className="h-full w-full object-cover" />
        )}
      </div>
      <div className="min-w-0">
        <p className="truncate text-sm font-medium text-app-text dark:text-app-text-dark">
          {book.title}
        </p>
        <p className="flex items-center text-xs text-app-text/60 dark:text-app-text-dark/60">
          {book.user.username}
          {book.user.isVerified && <VerifiedBadge />}
        </p>
        {note && (
          <p className="text-xs text-app-text/50 dark:text-app-text-dark/50">{note}</p>
        )}
      </div>
    </Link>
  );
}

export default async function LibraryPage() {
  const session = await auth();
  const userId = session?.user?.id;
  if (!userId) redirect("/login");

  const [saved, views, unlocks] = await Promise.all([
    prisma.bookFavorite.findMany({
      where: { userId },
      orderBy: { createdAt: "desc" },
      take: 30,
      select: {
        book: {
          select: {
            id: true,
            title: true,
            coverUrl: true,
            genre: true,
            user: { select: { username: true, isVerified: true } },
          },
        },
      },
    }),
    prisma.bookView.findMany({
      where: { userId },
      orderBy: { createdAt: "desc" },
      take: 200,
      select: {
        book: {
          select: {
            id: true,
            title: true,
            coverUrl: true,
            genre: true,
            userId: true,
            user: {
              select: { username: true, isVerified: true, avatarUrl: true },
            },
          },
        },
      },
    }),
    prisma.chapterUnlock.findMany({
      where: { userId, status: "SUCCESSFUL" },
      select: {
        chapter: {
          select: {
            book: {
              select: {
                userId: true,
                user: {
                  select: { username: true, isVerified: true, avatarUrl: true },
                },
              },
            },
          },
        },
      },
    }),
  ]);

  // Recently read: each book once, most recent first.
  const seen = new Set<string>();
  const recent: BookLite[] = [];
  for (const v of views) {
    if (seen.has(v.book.id)) continue;
    seen.add(v.book.id);
    recent.push(v.book);
    if (recent.length === 10) break;
  }

  // Most engaged creators: books read (once each) plus chapters unlocked (counted
  // three times, since paying is a stronger signal than reading). The reader's own
  // books don't count.
  const creators = new Map<string, Creator>();
  const creatorFor = (authorId: string, u: { username: string; isVerified: boolean; avatarUrl: string | null }) => {
    let c = creators.get(authorId);
    if (!c) {
      c = {
        userId: authorId,
        username: u.username,
        avatarUrl: u.avatarUrl,
        isVerified: u.isVerified,
        booksRead: new Set<string>(),
        unlocks: 0,
      };
      creators.set(authorId, c);
    }
    return c;
  };
  for (const v of views) {
    if (v.book.userId === userId) continue;
    creatorFor(v.book.userId, v.book.user).booksRead.add(v.book.id);
  }
  for (const u of unlocks) {
    const authorId = u.chapter.book.userId;
    if (authorId === userId) continue;
    creatorFor(authorId, u.chapter.book.user).unlocks += 1;
  }
  const topCreators = [...creators.values()]
    .map((c) => ({ ...c, score: c.booksRead.size + c.unlocks * 3 }))
    .sort((a, b) => b.score - a.score)
    .slice(0, 5);

  return (
    <main className="min-h-screen px-4 py-10">
      <div className="mx-auto max-w-md space-y-10">
        <h1 className="text-xl font-semibold text-app-text dark:text-app-text-dark">
          Library
        </h1>

        <Section title="Saved" empty="Books you save will appear here. Open a book and tap Save to library.">
          {saved.length > 0 && (
            <div className="space-y-2">
              {saved.map((s) => (
                <BookRow key={s.book.id} book={s.book} />
              ))}
            </div>
          )}
        </Section>

        <Section title="Recently read" empty="Books you open will appear here.">
          {recent.length > 0 && (
            <div className="space-y-2">
              {recent.map((b) => (
                <BookRow key={b.id} book={b} />
              ))}
            </div>
          )}
        </Section>

        <Section title="Creators you follow closely" empty="Creators whose books you read or unlock will appear here.">
          {topCreators.length > 0 && (
            <div className="space-y-2">
              {topCreators.map((c) => (
                <Link
                  key={c.userId}
                  href={`/u/${c.username}`}
                  className="flex items-center gap-3 rounded-2xl border border-black/5 bg-app-surface p-3 hover:opacity-90 dark:border-white/10 dark:bg-app-surface-dark"
                >
                  <Avatar src={c.avatarUrl} size={44} />
                  <div className="min-w-0">
                    <p className="flex items-center text-sm font-medium text-app-text dark:text-app-text-dark">
                      {c.username}
                      {c.isVerified && <VerifiedBadge />}
                    </p>
                    <p className="text-xs text-app-text/60 dark:text-app-text-dark/60">
                      {c.booksRead.size} {c.booksRead.size === 1 ? "book" : "books"} read
                      {c.unlocks > 0 ? ` · ${c.unlocks} unlocked` : ""}
                    </p>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </Section>

        <Section title="Downloaded for offline" empty="">
          <OfflineLibrary />
        </Section>
      </div>
    </main>
  );
}
