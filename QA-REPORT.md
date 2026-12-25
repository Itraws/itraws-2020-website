# Phase 4 QA & Launch Readiness Report

Scope: QA, concrete defect fixes, launch cleanup and documentation for the merged Phase 1–3 redesign (`master` at `a6cf362`). Out of scope: new features, new page designs, copy changes beyond consistency/defects, newsletter API behavior, and design-token changes.

## Verification setup

- Production build: `bun run build`, served with `bun run start` on `http://localhost:3100` (Next.js 16.5.3, Bun 1.4.5).
- Browser: headless Chromium 161 driven through `chrome-devtools-axi` at 1920, 1440, 1024, 768 and 390 CSS px.
- Visual target: Phase 3 Figma screenshots and `pages-tree.xml` geometry (`shot-home`, `shot-blog`, `shot-post`, `shot-project`, `shot-about`).
- Proof records: `/home/sambea/.treehouse/firstmate-7bab20/1/firstmate/data/itraws-phase-4-qa-launch/proof/final/` (29 full-height PNGs across the requested widths; outside the repo).
- Known intentional deviations were preserved: responsive adaptation of desktop-only frames, `/products` CTA “EXPLORE THE PROJECT →” / “EXPLORER LE PROJET →” anchored to `#overview`, FR footer slogan “Viser plus haut.”, localized FR tag labels, `/design-system` noindex showcase.

## Defects found and fixed

1. **Search ignored post tags.** `lib/post-filter.ts` matched only title/excerpt, while the acceptance criteria require title/excerpt/tag. Search now matches tag names, slugs and localized tag labels case-insensitively; combined category+search and empty state verified in browser; tests added in `tests/posts.test.ts`.
2. **Blog category chip order differed from the Figma frame.** The frame order is `All · Podcast · Blog post · Publication · News · Open source`; the archive previously rendered `All · Blog post · News · Publication · Open source · Podcast`. `PREFERRED_CATEGORIES` and the loader test now follow the Figma order.
3. **Typography box geometry diverged from Figma.** The Figma frames apply `text-box-trim: trim-both; text-box-edge: cap alphabetic` to mono labels, 16px body copy, and article paragraphs/list items. Without it, sections were 22–163px taller than the 1920px reference (home journal +22px, footer +30px, post article +133px, about principles +29px). Added `@utility text-trim`, trimmed `type-label`/`type-body`, trimmed article prose with matching 38px/16–19px spacing and list padding, and applied trims to custom labels, footer legal/social text, and the Home/Blog/Products display H1s that Figma trims. Display headings that Figma leaves untrimmed (about, mission, journal, post H1, related heading) were left alone.
4. **Footer and header brand mark box.** `BrandLogo`’s wordmark line box made the header logo link 35.5px tall (home indicator 4.7px low) and the footer brand row 12px taller than Figma. The mark now uses an explicit `height` box: home indicator is at `y=62.1` (Figma `62.12`) and the footer is `235.3px` tall (Figma `235.22`).
5. **PostCard geometry and wrapping.** Archive cards were 175–212px tall depending on title wrapping and titles wrapped one word later than Figma. Summary width is capped at 545px, cards use a 190px minimum height (pinned to 190px at `2xl` where the 708px grid matches Figma), and labels use the trimmed box. Blog archive now matches the 1106px Figma height; all 2xl cards are 190px.
6. **Privacy heading hierarchy.** The policy markdown used `###` section headings under an H1 (h1→h3 skip). Converted both locales to `##` and styled them with the compact legal `h2` rule (`prose-legal`) so the visual design is unchanged while semantic order is correct. Regression test added in `tests/content.test.ts`.
7. **Mobile navigation focus management.** The mobile sheet opened/closed with Escape but had no focus trap or focus restore. It now moves focus to the first sheet link, traps Tab/Shift+Tab within the header (logo, locale switch, close button, sheet links), restores focus to the menu button on Escape, closes on link click, and closes when the viewport crosses the `md` breakpoint. Verified at 390px.
8. **Interactive hit areas.** Trimming exposed small link boxes and several controls were under 24px. Added hit-area padding (with negative margins where needed to preserve Figma geometry) to header navigation/locale switch, footer social/privacy links, product back link, post breadcrumb/“view all” links; the blog search input now fills its 42px field. Showcase subscribe input and buttons were also made at least 24px/40px tall.
9. **Reduced motion.** `html` used smooth scrolling unconditionally. Added `@media (prefers-reduced-motion: reduce) { html { scroll-behavior: auto } }`; verified in the compiled CSS (Chrome DevTools emulation does not expose this media feature through the CLI).
10. **JSON-LD accuracy.** `Organization.logo` pointed at the 2039×1115 OG banner; it now points to `/brand/logo-default.svg`.
11. **Stale content metadata.** Two posts referenced a missing `/images/uploads/screenshot_...png` path in the unused `feature_image` front-matter field; cleared to empty strings.
12. **Dead/redundant work avoided.** Confirmed no Figma URLs or third-party image hosts remain in source or rendered pages (Phase 1 S3 URLs were already replaced by local assets in Phase 3). All components, UI primitives and public assets are still referenced; `Showcase*`, `/design-system`, `BrandCard`, `SubscribeInput` and the brand SVGs remain working.

## 1920px geometry after fixes (Figma target → measured)

| Page     | Sections (y/height)                  | Footer   | Page height                               |
| -------- | ------------------------------------ | -------- | ----------------------------------------- |
| Home     | 101/720, 837/630, 1483/568, 2067/595 | 2678/235 | 2913 (Figma 2913)                         |
| Blog     | 101/180, 297/368, 681/1106           | 1803/235 | 2038 (Figma 2038)                         |
| Post     | 101/496, 613/909, 1538/364           | 1918/235 | 2153 (Figma 2156; −3px subpixel rounding) |
| Products | 101/562, 679/278, 973/118            | 1107/235 | 1342 (Figma 1341)                         |
| About    | 101/594, 711/385, 1112/557           | 1685/235 | 1920 (Figma 1920)                         |

Post article body height is 785px vs Figma 788px (text-box rounding); all section boundaries and the related-post grid align.

## Verification results

- **Routes/status:** `/`, `/about`, `/blog`, `/products`, `/privacy`, all 8 `/blog/<slug>` posts, `/fr/...` equivalents, `/design-system`, `/sitemap.xml`, `/robots.txt` return 200; unknown EN/FR and unknown slug paths return 404; `/en` → `/` 307; `/fr/` → `/fr` 308.
- **Navigation/links:** all nav, footer, card and CTA links resolve; external social and share links use `target="_blank"` with `rel="noopener noreferrer"`; language switcher preserves path (`/blog/...` ↔ `/fr/blog/...`, `/about` ↔ `/fr/about`, `/` ↔ `/fr`); `#overview` anchor resolves and scrolls the products overview into view.
- **Blog interactions:** category chips filter to the correct posts (Podcast=1, Open source=2); search matches title, excerpt, tag name, slug and localized tag labels (`engineering`=2, `culture`=3, `product`=2, `Ingénierie`=2); combined filters (`Open source` + `engineering`=1); empty search shows `00 POSTS` and the empty-state copy; count is `aria-live="polite"`.
- **Related posts:** reviewed for all 8 posts; format tags excluded from similarity; each post returns two distinct, relevant posts.
- **Article body:** all 8 posts render headings, lists, bold inline text and paragraphs. No current post contains blockquotes, horizontal rules or markdown links; `.prose-journal` styles for `blockquote`, `hr` and `a` exist and were reviewed, but are not exercised by the current content.
- **Newsletter API:** `POST /api/subscribe` returns 400 for invalid name/email/JSON, 503 when `RESEND_API_KEY`/`NEWSLETTER_TO` are unset (no provider call), 200 on honeypot, 429 after 5 req/min, and generic 502 on provider failure without leaking provider detail (unit tests with mocked fetch). No live Resend call or real email was sent.
- **Accessibility:** one H1 per page; no heading-level skips (including `/privacy`); header/nav/main/footer landmarks present; every image has alt text or is explicitly decorative; all controls have accessible names; focus-visible outlines/rings present; mobile sheet focuses first link, traps Tab in header, closes on Escape, restores focus and closes when the viewport crosses the `md` breakpoint; `html lang` is `en`/`fr` per locale. Body/UI copy contrast on the guide palette is strong: ink/smoke 16.90, grey/smoke 11.72, saddle-brown/smoke 10.85, white/ink 18.95, wheat/ink 11.19, ink/yellow 15.81, white/saddle-brown 12.16, search placeholder 5.04.
- **Responsive:** no horizontal overflow across `/`, `/about`, `/blog`, `/blog/<slug>`, `/products`, `/privacy`, 404 and `/fr` at 390, 768, 1024, 1280, 1440 and 1920; screenshots reviewed at 390/768/1024/1440/1920; images load with `next/image` dimensions and appropriate `sizes`; touch targets on public pages are ≥24px (menu button 40px, mobile sheet links 48px min, locale switch 44px).
- **Performance/hygiene:** no console errors on any route; fonts are self-hosted `.woff2` under `/_next/static/media` with no external font requests; only local `_next/image` requests for photos; no layout shift observed on font load; sitemap has 26 unique EN/FR URLs and excludes `/design-system`; robots points at the sitemap; OG/Twitter/canonical/hreflang metadata present on pages and posts; JSON-LD Organization/WebSite accurate; `/design-system` has `noindex, nofollow`.
- **Gates:** `bun run lint`, `bun run fmt:check`, `bun run typecheck`, `bun test` (59 pass) and `bun run build` all pass on the ship branch.

## Known limitations / risks

- **No public newsletter form in the accepted designs.** Phase 3 removed the old home newsletter form per the Figma frames (decision recorded in the Phase 3 pipeline); the QA checklist’s client-form validation therefore has no public UI to exercise. The `/api/subscribe` endpoint and design-system `SubscribeInput` pattern remain intact and tested.
- **Vercel branch preview.** A preview deployment for `fm/itraws-phase-4-qa-launch` is created only after the no-mistakes pipeline pushes the branch/opens the PR, so it cannot be checked from the pre-push worktree. The existing `master` deployment at `a6cf362` reports Vercel status `success` (“Deployment has completed”) and Vercel Security Review `success`.
- **Brand accent contrast.** `--brand-peru` on white/smoke is 3.16:1 / 2.82:1, below 4.5:1 for small text; it is used for hover states, focus rings, and showcase accents (large bold CardTitle passes 3:1). `--brand-tan` placeholders in the `/design-system` showcase are 2.20:1 (the public blog search placeholder uses grey/70 at 5.04:1). Token changes are out of scope; flagged for a future design decision.
- **Unused markdown features.** Blockquote, horizontal-rule and link styles are implemented in `.prose-journal` but absent from the 8 published posts.
- **`feature_image` front matter** is retained in the schema but unused by the redesigned pages; covered by loader tests.
- **Cold font build.** `next/font/google` self-hosts the three brand families at build time; a cold build needs network access to Google Fonts (already cached on this machine).
- Lazy-loaded images do not paint in Chrome’s `captureBeyondViewport` full-page captures; proof screenshots were captured with a full-height viewport so every image loads and is visible. This is a capture artifact, not a site defect.

## Vercel production settings checklist

- Framework: Next.js (`vercel.json`), install/build uses Bun 1.4.5, Node.js ≥20.9 (`package.json` engines); build command `bun run build`.
- Environment variables (Preview and Production): `RESEND_API_KEY` (Resend API key), `NEWSLETTER_TO` (destination inbox), `NEWSLETTER_FROM` (verified sender; optional, defaults to `Itraws <onboarding@resend.dev>`). With the first two unset, `/api/subscribe` returns 503 and the rest of the site works normally.
- Preview deployments should be checked on the opened PR once the pipeline pushes the branch; do not deploy to production from the worker.

## Definition of done

- [x] Concrete defects fixed with QA evidence; no speculative refactors.
- [x] Regression tests added for search-by-tag (including localized labels), category order, privacy heading order; existing tests updated; all tests pass.
- [x] README refreshed (stack, tooling, scripts, routes, content/i18n, design system, env vars, deployment).
- [x] QA report committed; proof records captured at 1920/1440/1024/768/390.
- [x] `bun run lint`, `bun run fmt:check`, `bun run typecheck`, `bun test`, `bun run build` green.
- [ ] Vercel branch preview health confirmed after the pipeline pushes the branch (blocked on push by design; master deployment is green).
