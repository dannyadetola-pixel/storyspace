import Link from "next/link";
import type { CSSProperties } from "react";
import { prisma } from "@/lib/prisma";
import { toProxyUrl } from "@/lib/media";
import LandingMotion from "@/components/LandingMotion";

// Signed-out homepage. The shelf and the excerpt come from the database.
// The header (brand and log-in link) is provided by the layout, so this page
// starts straight at the hero.

const GENRES = [
  "Romance",
  "Fantasy",
  "Mystery",
  "Science fiction",
  "Thriller",
  "Literary fiction",
  "Horror",
  "Photography",
  "Poetry",
];

const BOOK_SELECT = {
  id: true,
  title: true,
  coverUrl: true,
  genre: true,
  user: { select: { username: true } },
} as const;

const vi = (i: number) => ({ "--i": i } as CSSProperties);

// First N words of a text, for a locked preview. Only this much leaves the server.
function preview(text: string, words: number): string {
  return text.trim().split(/\s+/).slice(0, words).join(" ") + "…";
}

function naira(kobo: number): string {
  return `₦${(kobo / 100).toLocaleString("en-NG", { maximumFractionDigits: 2 })}`;
}

export default async function LandingPage() {
  // Shelf: editor picks first, then the most-read books to fill the four places.
  const picks = await prisma.editorPick.findMany({
    orderBy: { position: "asc" },
    take: 4,
    select: { book: { select: BOOK_SELECT } },
  });
  let shelf = picks.map((p) => p.book);
  if (shelf.length < 4) {
    shelf = await prisma.book.findMany({
      orderBy: { views: { _count: "desc" } },
      take: 4,
      select: BOOK_SELECT,
    });
  }

  // Excerpt: a book whose chapter one is free and whose chapter two is priced.
  const candidates = await prisma.book.findMany({
    where: { chapters: { some: { isPublished: true } } },
    orderBy: { views: { _count: "desc" } },
    take: 10,
    select: {
      id: true,
      title: true,
      user: { select: { username: true } },
      chapters: {
        where: { isPublished: true },
        orderBy: { order: "asc" },
        take: 2,
        select: { title: true, body: true, priceKobo: true },
      },
    },
  });
  const sample =
    candidates.find(
      (b) =>
        b.chapters.length === 2 &&
        b.chapters[0].priceKobo === 0 &&
        b.chapters[1].priceKobo > 0
    ) ?? null;

  const freeParagraphs = sample
    ? sample.chapters[0].body.split(/\n\n+/).filter(Boolean).slice(0, 2)
    : [];
  const lockedPreview = sample ? preview(sample.chapters[1].body, 36) : "";

  return (
    <div className="ld">
      <div className="ld-spot" data-spot aria-hidden="true" />
      <div className="ld-ambient" aria-hidden="true">
        <i />
        <i />
      </div>
      <LandingMotion />

      <div className="ld-wrap">
        <section className="ld-hero">
          <p className="ld-kicker ld-sans">Serialised books, read and written in one place</p>
          <h1 className="ld-h1">
            <span className="ld-mask"><span className="ld-word" style={vi(0)}>Stories</span></span>{" "}
            <span className="ld-mask"><span className="ld-word" style={vi(1)}>people</span></span>{" "}
            <span className="ld-mask"><span className="ld-word" style={vi(2)}>come</span></span>{" "}
            <span className="ld-mask"><span className="ld-word" style={vi(3)}>back</span></span>{" "}
            <span className="ld-mask"><span className="ld-word" style={vi(4)}><em>for.</em></span></span>
          </h1>
          <div className="ld-rule" />
          <div className="ld-row">
            <p className="ld-lede">
              Turn drafts into chapters, readers into fans, and stories into income on
              StorySpace. Own your story. Keep the momentum. Monetize your craft.
            </p>
            <div className="ld-ctas ld-sans">
              <Link href="/signup" className="ld-btn ld-btn-solid ld-magnetic">
                Sign up free
              </Link>
              <Link href="/login" className="ld-btn ld-btn-line ld-magnetic">
                Log in
              </Link>
            </div>
          </div>
          <Link href="/explore" className="ld-browse ld-sans">
            Browse stories first
          </Link>
        </section>

        <div className="ld-strip ld-sans" aria-hidden="true">
          <div className="ld-track">
            {[0, 1].map((k) => (
              <span key={k}>
                {GENRES.map((g) => (
                  <span key={g}>
                    {g} <i>✦</i>{" "}
                  </span>
                ))}
              </span>
            ))}
          </div>
        </div>

        {shelf.length > 0 && (
          <>
            <div className="ld-shelf-head">
              <h2>On the shelf</h2>
              <Link href="/explore" className="ld-sans">See all books</Link>
            </div>
            <div className="ld-shelf">
              {shelf.map((book, i) => {
                const cover = toProxyUrl(book.coverUrl);
                return (
                  <Link
                    key={book.id}
                    href={`/books/${book.id}`}
                    className="ld-book"
                    data-reveal
                    style={{ transitionDelay: `${i * 0.12}s` }}
                  >
                    <div className="ld-cover ld-tilt">
                      {cover ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img src={cover} alt="" />
                      ) : (
                        <span className="ld-cover-label ld-sans">{book.title}</span>
                      )}
                    </div>
                    <h3>{book.title}</h3>
                    <p className="ld-sans">
                      {book.user.username} · {book.genre ?? "Book"}
                    </p>
                  </Link>
                );
              })}
            </div>
          </>
        )}

        {sample && (
          <section className="ld-excerpt">
            <p className="ld-label ld-sans">From chapter one · {sample.title}</p>
            <h2>{sample.chapters[0].title}</h2>
            {freeParagraphs.map((text, i) => (
              <p key={`free-${i}`} data-reveal style={{ transitionDelay: `${i * 0.15}s` }}>
                {text}
              </p>
            ))}
            <div className="ld-locked">
              <p data-reveal style={{ transitionDelay: `${freeParagraphs.length * 0.15}s` }}>
                {lockedPreview}
              </p>
              <div className="ld-unlock ld-sans">
                <span>
                  {sample.chapters[1].title} is locked. <b>Unlock for {naira(sample.chapters[1].priceKobo)}</b> to keep reading.
                </span>
                <Link href="/signup" className="ld-btn ld-btn-solid ld-magnetic">
                  Unlock
                </Link>
              </div>
            </div>
          </section>
        )}

        <section className="ld-close">
          <div>
            <h2>
              <span className="ld-mask"><span className="ld-word" style={vi(0)}>Read</span></span>{" "}
              <span className="ld-mask"><span className="ld-word" style={vi(1)}>the</span></span>{" "}
              <span className="ld-mask"><span className="ld-word" style={vi(2)}>first</span></span>{" "}
              <span className="ld-mask"><span className="ld-word" style={vi(3)}>chapter</span></span>{" "}
              <span className="ld-mask"><span className="ld-word" style={vi(4)}>free.</span></span>
              <br />
              <span className="ld-mask"><span className="ld-word" style={vi(5)}>Follow</span></span>{" "}
              <span className="ld-mask"><span className="ld-word" style={vi(6)}>the</span></span>{" "}
              <span className="ld-mask"><span className="ld-word" style={vi(7)}>story</span></span>{" "}
              <span className="ld-mask"><span className="ld-word" style={vi(8)}>from</span></span>{" "}
              <span className="ld-mask"><span className="ld-word" style={vi(9)}>there.</span></span>
            </h2>
            <p className="ld-sans" data-reveal>
              No app store required. Create an account in under a minute, stack your library,
              and read offline whenever you want.
            </p>
          </div>
          <Link href="/signup" className="ld-btn ld-btn-solid ld-sans ld-magnetic">
            Sign up free
          </Link>
        </section>

        <footer className="ld-footer ld-sans">
          <span>© StorySpace</span>
          <span>Explore · Log in · Sign up</span>
        </footer>
      </div>
    </div>
  );
}
