# Itraws-2020

> Itraws new website for 2020

Built with Next.js (App Router), React, Tailwind CSS, next-intl, tRPC, Strapi CMS and Bun.

## Requirements

- Bun 1.4.5
- Node.js >= 20.9

## Build Setup

```bash
# install dependencies
$ bun install

# serve with hot reload at localhost:3000
$ bun run dev

# create a production build
$ bun run build

# start the production server
$ bun run start
```

For local development, copy `.env.example` to `.env.local` and set `STRAPI_URL` and `STRAPI_API_TOKEN`; CMS-backed routes fail with a configuration error when either is missing.

## Toolchain

| Command             | Purpose                               |
| ------------------- | ------------------------------------- |
| `bun run dev`       | Start the Next.js development server  |
| `bun run build`     | Build the production application      |
| `bun run start`     | Start the production server           |
| `bun run lint`      | Run Oxlint                            |
| `bun run lint:fix`  | Run Oxlint with fixes                 |
| `bun run fmt`       | Format with Oxfmt                     |
| `bun run fmt:check` | Verify formatting                     |
| `bun run typecheck` | Type-check with Oxc's `tsrs`          |
| `bun test`          | Run unit tests with Bun's test runner |

## Content

Content is managed in Strapi CMS (localized `en`/`fr` entries for site settings, the home/about/products/blog/blog-post/privacy single types, and published articles). Page copy and articles can be edited in Strapi without changing code.

```
user -> Next.js page -> tRPC (/api/trpc or server caller) -> Strapi REST Content API -> tRPC -> page
```

- **tRPC**: `trpc/init.ts`, `trpc/routers/content.ts` (`getSiteSettings`, `getHome`, `getAbout`, `getProducts`, `getBlogPage`, `getBlogPostPage`, `getPrivacy`, `getPosts`, `getArticleBySlug`, `getArticleAlternates`), `trpc/routers/_app.ts`, client/server bindings in `trpc/client.tsx` and `trpc/server.tsx`, and the HTTP handler at `app/api/trpc/[trpc]/route.ts`.
- **Strapi client**: `lib/strapi/` contains the server-side fetch client with explicit populate paths (`client.ts`, `populate.ts`), raw response types (`types.ts`), mappers to the domain types in `content/types.ts` (`mappers.ts`), and article helpers (`articles.ts`). Published reads use `next: { revalidate: 60, tags: ['strapi'] }` and paginate through every Strapi page. Missing `STRAPI_URL`/`STRAPI_API_TOKEN` raises a configuration error instead of falling back to static content.
- **Rendering**: the `(site)` layout, pages and `generateMetadata` call tRPC server procedures; `BlogArchive` filters the server-provided posts client-side. The `(site)` layout seeds the header language switcher from the request pathname through `getArticleAlternates` and the header refreshes the `getArticleAlternates` query on the client, falling back to `/blog` when no counterpart exists. `app/sitemap.ts` is dynamic and reads each locale's article slugs from Strapi. `/design-system` and `/api/subscribe` stay independent of Strapi.
- **Static modules**: `content/pages/`, `content/site.ts` and `content/blog/*.md` are kept only as seed/migration source for bootstrap tooling that loads content into Strapi (`lib/posts.ts` exposes the front-matter parser for that tooling); CMS-backed `(site)` pages do not import them. The static design-system layout (`app/[locale]/(design-system)/layout.tsx`) intentionally imports `navigation`, `languageLabel` and `footerContent` from `content/site.ts` for its showcase chrome.
- **Markdown**: article bodies and the privacy policy are stored as Markdown in Strapi and rendered with `next-mdx-remote/rsc` in Markdown mode (`format: 'md'`) through `lib/markdown.ts` and `components/Markdown.tsx`, so CMS HTML/JSX is discarded rather than evaluated.
- UI messages for next-intl (navigation chrome, 404) live in `i18n/messages/en.json` and `i18n/messages/fr.json`.

All CMS-backed pages and the sitemap are rendered dynamically per request (the CI build runs without Strapi env or network access) and cache Strapi reads for 60 seconds. `/api/trpc` and `/api/subscribe` are dynamic route handlers.

## Content CMS

Content is being migrated to the hosted Strapi 5 CMS (`STRAPI_URL`). Phase 1 keeps the repo modules as the migration source and provides two idempotent scripts:

```bash
# create/update components and content types, remove unused starter types
$ bun run cms:sync

# upload media, then create/update/publish all localized content
$ bun run cms:seed
```

Both scripts read `STRAPI_ADMIN_TOKEN` (Content-Type Builder + Content Manager) or fall back to the local admin token file; the token is never printed. `bun run cms:sync --check` reports schema drift without mutating Strapi. `bun scripts/strapi-seed-content.ts --skip-single-types` seeds media and articles only. Strapi's upload security denylist rejects SVG, so the GoLooka SVG logos are uploaded from pre-rendered transparent PNGs (`public/images/products/golooka-logo*.png`). `STRAPI_API_TOKEN` is the read-only Content API token for the site (Phase 2).

## Routes

| Route                         | Description                                                     |
| ----------------------------- | --------------------------------------------------------------- |
| `/`                           | Home: hero, mission, GoLooka featured product, latest journal   |
| `/about`                      | About: mission, how we build, our work                          |
| `/products`                   | Products: Victoria Analytica, GoLooka (`#overview`, `#golooka`) |
| `/blog`                       | Journal archive: featured story, category chips, search         |
| `/blog/<slug>`                | Article page for each published article in Strapi               |
| `/privacy`                    | Privacy policy (`prose-journal prose-legal`)                    |
| `/fr/...`                     | French equivalents of every route above                         |
| `/design-system`              | Noindex static design-system showcase (excluded from sitemap)   |
| `/sitemap.xml`, `/robots.txt` | Dynamic sitemap from Strapi articles and robots route           |
| `/api/trpc/*`                 | tRPC HTTP endpoint (batch link + superjson)                     |
| `/api/subscribe`              | POST newsletter endpoint (Resend integration)                   |
| unknown paths                 | Localized 404 page (`app/[locale]/(site)/not-found.tsx`)        |

## Page designs

The marketing pages implement the Phase 3 Figma frames, adapted responsively (no mobile/tablet frames exist, so 390px and 768px layouts follow the desktop hierarchy):

- **Shared chrome** (`components/Header.tsx`, `components/Footer.tsx`): smoke navigation bar with a current-page indicator on home, underlined active links, locale switch, and a mobile sheet; dark footer with brand signature, slogan and social links. Shared primitives: `PageContainer`, `SectionKicker`, `PhotoPanel`, `AfricaMapPanel`, `ProductLogo`, `JournalCard`, `PostCard`, `EditorialIllustration`.
- **Home** (`/`): hero split with mountain photograph, About Itraws (Africa map panel + mission + three principles), GoLooka featured product dark split, Journal (three latest posts + View all articles).
- **Blog** (`/blog`): masthead, featured story with the layered editorial illustration, archive heading with live post count, category chips and search (client filtering island in `components/BlogArchive.tsx`), two-column grid of all posts, and an empty state.
- **Blog post** (`/blog/[slug]`): breadcrumb hero, publishing details (date, authors, share links), Markdown article body styled with the `prose-journal` layer in `app/globals.css`, and two related posts.
- **Products** (`/products`): Victoria Analytica and GoLooka sections, each with a product logo hero, "How it helps" overview, and related journal entry.
- **About** (`/about`): mission split, How we build principles, Our work dark feature.
- **Privacy** (`/privacy`) and **404**: restyled with the same tokens and chrome (no Figma frame).
- **Assets**: photographs, illustration layers and product logos (e.g. `public/images/products/golooka-logo.svg`, `public/images/products/victoria-analytica-logo.png`) live under `public/images/` (copied from Figma); logo marks and canonical brand SVGs stay in `public/brand/`.

## Design system

- **Tokens**: ITRAWS brand colors, type scale, radii, and shadcn/ui semantic variables live in `app/globals.css` (`@theme` blocks mapped to CSS variables). Brand palette metadata for the showcase lives in `lib/design-tokens.ts`.
- **Text-box trimming**: the Figma frames use `text-box-trim: trim-both` / `text-box-edge: cap alphabetic` on labels, 16px body copy, article paragraphs and list items. `@utility text-trim`, the `type-label`/`type-body` overrides, and `.prose-journal` reproduce that so section geometry and typography align with the 1920px references. Display headings keep the guide's `leading-[0.95]` scale. `prefers-reduced-motion` disables smooth scrolling.
- **Fonts**: Rufina, Sintony, and Fragment Mono are loaded through `next/font/google` in `app/fonts.ts` with `display: 'swap'` and the latin subset, then mapped to the `--font-display`, `--font-sans`, and `--font-mono` theme tokens in `app/globals.css`.
- **shadcn/ui**: `components.json` configures Tailwind v4 CSS variables and `lib/utils.ts` exposes `cn`. Primitives live in `components/ui` with Button and Badge variants mapped to the brand guide.
- **craft-ds**: `craft-ds/ds.css` is imported after Tailwind and its typography is overridden to the ITRAWS scale. Layout primitives (`Nav`, `Main`, `Section`, `Container`) and `Prose` are wired into the App Router shell and Markdown renderer.
- **Showcase**: `/design-system` renders the palette, type scale, logo/Africa assets, Button and Badge variants, subscribe input, cards, and navigation/footer compositions. It is `noindex` and excluded from the sitemap.
- **Brand assets**: canonical SVGs are copied into `public/brand/`.

## Deployment (Vercel)

The repository is imported in Vercel, which detects Next.js automatically (`bun run build`, Bun 1.4.5; `vercel.json` pins the framework). Every branch/PR gets a Vercel preview deployment; production uses the project's configured domain and settings. The `/api/subscribe` endpoint accepts newsletter signups and emails submissions through Resend. Configure these environment variables in the Vercel project (Preview and Production):

| Variable           | Example                                             | Purpose                                                                                          |
| ------------------ | --------------------------------------------------- | ------------------------------------------------------------------------------------------------ |
| `STRAPI_URL`       | `https://strapi-7nqfttxqa8e2c0izi9td905q.sambea.ca` | Strapi base URL (server-side only)                                                               |
| `STRAPI_API_TOKEN` | read-only Content API token                         | Strapi Bearer token used by the tRPC content procedures (server-side only, never `NEXT_PUBLIC_`) |
| `RESEND_API_KEY`   | `re_...`                                            | Resend API key                                                                                   |
| `NEWSLETTER_TO`    | `hello@itraws.com`                                  | Destination inbox                                                                                |
| `NEWSLETTER_FROM`  | `Itraws <newsletter@itraws.com>`                    | Verified sender (defaults to `Itraws <onboarding@resend.dev>`)                                   |

`STRAPI_URL` and `STRAPI_API_TOKEN` are required at runtime for every CMS-backed route; when they are missing, requests fail with a clear configuration error rather than serving stale static content. Next.js image optimization allows the Strapi hosts over HTTPS (`strapi-7nqfttxqa8e2c0izi9td905q.sambea.ca`, `strapi.itraws.com`) plus the `STRAPI_URL` host over its configured protocol when set.

Until `RESEND_API_KEY` and `NEWSLETTER_TO` are set the endpoint responds `503` (`Newsletter signup is not configured`), so the site degrades gracefully with no provider call. The endpoint validates JSON/name/email with `400`, uses a `website` honeypot field (silent `200` without sending), applies basic in-memory per-IP rate limiting (5 requests per minute, `429` + `Retry-After`), and returns a generic `502` without leaking Resend error details. `NEWSLETTER_FROM` defaults to `Itraws <onboarding@resend.dev>`.

The redesigned page frames in Figma do not include a public newsletter form, so the current marketing pages do not render one; the API and the design-system `SubscribeInput` pattern remain available for future use.
