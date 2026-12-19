import Link from "next/link";
import { auth } from "@/lib/auth";
import { isAdmin } from "@/lib/admin";
import ThemeToggle from "./ThemeToggle";
import LogoutButton from "./LogoutButton";
import NotificationBell from "./NotificationBell";

const iconLink =
  "flex h-9 w-9 items-center justify-center rounded-full text-app-text/70 hover:text-app-text dark:text-app-text-dark/70 dark:hover:text-app-text-dark";

export default async function Header() {
  const session = await auth();
  const signedIn = !!session?.user;
  const admin = isAdmin(session);

  // Signed-out visitors see the fixed dark landing page, so the header is dark
  // too. Signed-in users get the normal themed header.
  const linkClass = signedIn
    ? "hover:text-app-text dark:hover:text-app-text-dark"
    : "hover:text-white";
  const navTone = signedIn
    ? "text-app-text/70 dark:text-app-text-dark/70"
    : "text-white/70";
  const headerClass = signedIn
    ? "sticky top-0 z-30 bg-app-bg/95 pt-[env(safe-area-inset-top)] backdrop-blur border-b border-black/5 dark:border-white/10 dark:bg-app-bg-dark/95"
    : "sticky top-0 z-30 bg-[#000000] pt-[env(safe-area-inset-top)] border-b border-white/10 text-white";

  // Desktop only: the full text menu.
  const desktopLinks = (
    <>
      <Link href="/books" className={linkClass}>
        Books
      </Link>
      <Link href="/explore" className={linkClass}>
        Explore
      </Link>
      {signedIn ? (
        <>
          <Link href="/library" className={linkClass}>
            Library
          </Link>
          <Link href="/chats" className={linkClass}>
            Chats
          </Link>
          <Link href="/wallet" className={linkClass}>
            Wallet
          </Link>
          <Link href="/profile" className={linkClass}>
            Profile
          </Link>
          {admin && (
            <Link href="/admin" className={linkClass}>
              Admin
            </Link>
          )}
          <ThemeToggle />
          <LogoutButton />
        </>
      ) : (
        <Link href="/login" className={linkClass}>
          Log in
        </Link>
      )}
    </>
  );

  return (
    <header className={headerClass}>
      <div className="max-w-3xl mx-auto px-4 h-14 flex items-center justify-between">
        <Link
          href="/"
          className="font-medium text-app-primary dark:text-app-primary-dark"
        >
          StorySpace
        </Link>

        <div className="flex items-center gap-2">
          <nav className={`hidden md:flex items-center gap-5 text-sm ${navTone}`}>
            {desktopLinks}
          </nav>

          {signedIn ? (
            <div className="flex items-center gap-1 md:hidden">
              <Link href="/profile" aria-label="Profile" title="Profile" className={iconLink}>
                <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
                  <circle cx="12" cy="8" r="4" />
                  <path d="M4 21c0-4 3.6-7 8-7s8 3 8 7" />
                </svg>
              </Link>
              {admin && (
                <Link href="/admin" aria-label="Admin" title="Admin" className={iconLink}>
                  <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
                    <path d="M12 3l7 3v6c0 4.5-3 7.5-7 9-4-1.5-7-4.5-7-9V6z" />
                  </svg>
                </Link>
              )}
              <ThemeToggle />
              <LogoutButton />
            </div>
          ) : (
            <Link href="/login" className={`text-sm md:hidden ${linkClass}`}>
              Log in
            </Link>
          )}

          {/* Rendered once, so it polls once. */}
          {signedIn && <NotificationBell />}
        </div>
      </div>
    </header>
  );
}
