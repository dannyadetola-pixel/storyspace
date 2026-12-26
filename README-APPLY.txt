LANDING PAGE: EDITORIAL DESIGN, BUILT FROM THE DATABASE
=======================================================

1. UNZIP
   From the project folder:

     unzip -o landing-page-changes.zip

   Files added or replaced:
     src/components/LandingPage.tsx    (replaced)
     src/components/LandingMotion.tsx  (new)
     globals-landing.css               (new: CSS to append, see step 2)

2. ADD THE STYLES
   The landing CSS is appended to globals.css, not overwritten:

     cat globals-landing.css >> src/app/globals.css

   Then delete globals-landing.css from the project folder:

     rm globals-landing.css

3. CHECK src/app/page.tsx
   It should already contain:

     import LandingPage from "@/components/LandingPage";
     ...
     return session?.user ? <HomeFeed /> : <LandingPage />;

   If it still imports MarketingHero for the landing, change it as shown above.
   The login and signup pages keep using MarketingHero, so they are unaffected.

4. TEST
   a. Run npm run dev and open localhost:3000 in a private window.
      You should see the editorial hero, the genre strip, the shelf of real
      books, a chapter excerpt, and the closing section.
   b. The shelf and excerpt change when the database changes. Books with a
      free chapter one and a priced chapter two qualify for the excerpt. If none
      do, that section is hidden.
   c. Sign up free and Log in go to /signup and /login.
   d. Check on a phone-width window: the glows drift, and the spotlight stays off.

5. PUSH
   git add .
   git commit -m "Landing page: editorial design with live shelf and excerpt"
   git push

NOTES
-----
- The header from the layout provides the brand and the Log in link, so the
  landing page has no nav of its own.
- Only the first 36 words of the locked chapter are sent to the browser.
  The rest of the chapter stays on the server, as it does on the chapter page.
- Run npx tsc --noEmit before pushing. The last build failed on a type error,
  so check it locally first.
