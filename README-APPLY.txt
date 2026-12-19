LIBRARY, MOBILE NAVIGATION, EDITOR-PICK CONGRATULATIONS
=======================================================

1. SCHEMA (manual)
   Follow prisma/SCHEMA-ADDITIONS.txt: add EDITOR_PICKED to NotificationType,
   add the bookFavorites and favorites relations, and add the BookFavorite model.
   Then:

     npx prisma validate
     npx prisma generate
     npx prisma migrate deploy
     npx prisma migrate status

2. UNZIP
   From the project folder:

     unzip -o library-nav-changes.zip

   Files added or replaced:
     prisma/migrations/20261118100000_notify_editor_picked/migration.sql  (new)
     prisma/migrations/20261118100100_book_favorites/migration.sql        (new)
     src/lib/notify.ts                                                   (replaced)
     src/app/api/admin/editor-picks/route.ts                             (replaced)
     src/app/api/books/[id]/favorite/route.ts                            (new)
     src/components/FavoriteButton.tsx                                   (new)
     src/app/library/page.tsx                                            (replaced)
     src/components/BottomNav.tsx                                        (replaced)
     src/components/ThemeToggle.tsx                                      (replaced)
     src/components/LogoutButton.tsx                                     (replaced)
     src/components/Header.tsx                                           (replaced)

3. ADD THE SAVE BUTTON TO THE BOOK PAGE (one import, one line)
   In src/app/books/[id]/page.tsx:
   a. Add this import with the others at the top:

        import FavoriteButton from "@/components/FavoriteButton";

   b. Find this line:

        <DownloadBookButton bookId={book.id} />

      and add this directly after it:

        <FavoriteButton bookId={book.id} />

4. TEST
   a. Open a book and tap Save to library. It changes to "Saved to library".
      Tap again to remove it.
   b. Open Library. Saved books appear at the top. Recently read books and
      creators you read or unlock appear below. Downloads are at the bottom.
   c. On a phone, the bottom bar shows Home, Books, Explore, Library, Chats and
      Wallet. Each opens its page.
   d. On a phone, the top bar shows Profile, theme, log out and the bell. Admins
      also see a shield icon. The text menu is gone on phones.
   e. On desktop, the full text menu still shows.
   f. Add a book to Top picks by editors. Its author gets a notification:
      "Congratulations! ... has been chosen for Top picks by editors." Adding the
      same book again is refused and sends nothing.

5. PUSH
   git add .
   git commit -m "Library with saved books and reading history, mobile icon navigation, editor-pick congratulations"
   git push

NOTES
-----
- Profile moved to the top bar because the bottom bar can't fit seven
  destinations legibly. Tell me if you'd rather have a seventh tab.
- "Creators you follow closely" ranks by books read, plus three points per
  unlocked chapter.
