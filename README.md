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
- **Rendering**: the `(site)` layout, pages and `generateMetadata` call tRPC server procedures; `BlogArchive` filters the server-provided posts client-side. The `(site)` layout seeds the header language switcher from the request pathname through `getArticleAlternates` and the header refreshes the `getArticleAlternates` query on the client; `/api/trpc` resolves the active preview cookie server-side so client-side navigation during preview also gets draft-aware alternates, falling back to `/blog` when no counterpart exists. `app/sitemap.ts` is dynamic and reads each locale's article slugs from Strapi. `/design-system` and `/api/subscribe` stay independent of Strapi.
- **Static modules**: `content/pages/`, `content/site.ts` and `content/blog/*.md` are kept only as seed/migration source for bootstrap tooling that loads content into Strapi (`lib/posts.ts` exposes the front-matter parser for that tooling); CMS-backed `(site)` pages do not import them. The static design-system layout (`app/[locale]/(design-system)/layout.tsx`) intentionally imports `navigation`, `languageLabel` and `footerContent` from `content/site.ts` for its showcase chrome.
- **Markdown**: article bodies and the privacy policy are stored as Markdown in Strapi and rendered with `next-mdx-remote/rsc` in Markdown mode (`format: 'md'`) through `lib/markdown.ts` and `components/Markdown.tsx`, so CMS HTML/JSX is discarded rather than evaluated.
- UI messages for next-intl (navigation chrome, 404) live in `i18n/messages/en.json` and `i18n/messages/fr.json`.

All CMS-backed pages and the sitemap are rendered dynamically per request (the CI build runs without Strapi env or network access) and cache Strapi reads for 60 seconds. `/api/trpc`, `/api/preview`, `/api/revalidate` and `/api/subscribe` are dynamic route handlers.

### Preview and revalidation

- **Draft preview**: Strapi previews open `GET /api/preview?secret=<PREVIEW_SECRET>&url=<path>&status=draft` (default `status=draft`; use `status=published` to exit). The route compares the secret in constant time, rejects anything except safe relative paths on known EN/FR routes (`/`, `/about`, `/products`, `/privacy`, `/blog`, `/blog/<slug>`, `/fr/...`, `/design-system`; no absolute URLs, `..`, encoded traversal, query strings or unknown routes), enables Next.js `draftMode()`, sets an httpOnly signed token cookie (`itraws_preview_token`; `SameSite=None; Secure` in production so Strapi's embedded preview iframe can send it, `SameSite=Lax` in development) and `307`-redirects to the normalized path with `Cache-Control: no-store` and `X-Robots-Tag: noindex, nofollow`.
- **Signed preview token**: `lib/preview-token.ts` signs a 15-minute HMAC-SHA256 token with `PREVIEW_SECRET`. Only `draftMode()` plus a valid, unexpired cookie token produces a `previewToken` passed into the tRPC content procedures (`previewToken` input from server renderers, or resolved server-side from the preview cookie by `/api/trpc` so client-side queries stay draft-aware without exposing the token to the browser). With a valid token the Strapi client adds `status=draft` for articles (the only draft-enabled content type) and uses `cache: 'no-store'` for every read; invalid, tampered, expired or wrong-secret tokens fall back to the cached published read and never expose drafts. When a preview cookie is missing or expired, the page renders a clear "Preview expired" notice over published content.
- **Noindex**: pages and metadata rendered during preview (or with an expired preview cookie) set `robots: { index: false, follow: false }`.
- **Revalidation webhook**: `POST /api/revalidate` authenticates Strapi webhooks by `x-webhook-secret` header or `?secret=` query against `REVALIDATE_SECRET` in constant time, calls `revalidateTag('strapi', { expire: 0 })` and returns `200 { revalidated: true, tag: "strapi" }`. Anonymous or misconfigured calls get `401`/`503`. The 60-second fetch revalidate remains the fallback when no webhook arrives.

## Content workflow

### Environment variables

| Variable             | Where                        | Purpose                                                                   |
| -------------------- | ---------------------------- | ------------------------------------------------------------------------- |
| `STRAPI_URL`         | Server (Vercel/`.env.local`) | Strapi base URL, e.g. `https://strapi-7nqfttxqa8e2c0izi9td905q.sambea.ca` |
| `STRAPI_API_TOKEN`   | Server (Vercel/`.env.local`) | Read-only Content API token used by the site (never `NEXT_PUBLIC_*`)      |
| `PREVIEW_SECRET`     | Server (Vercel/`.env.local`) | Shared secret for `/api/preview` and preview token signing                |
| `REVALIDATE_SECRET`  | Server (Vercel/`.env.local`) | Shared secret for the `/api/revalidate` webhook                           |
| `STRAPI_ADMIN_TOKEN` | Local/agent tooling only     | Content-Type Builder + Content Manager token for sync/seed/edit scripts   |
| `RESEND_API_KEY`     | Server                       | Newsletter provider key                                                   |
| `NEWSLETTER_TO`      | Server                       | Newsletter destination inbox                                              |
| `NEWSLETTER_FROM`    | Server                       | Newsletter sender (defaults to `Itraws <onboarding@resend.dev>`)          |

Local development: copy `.env.example` to `.env.local`, fill `STRAPI_URL`, `STRAPI_API_TOKEN`, `PREVIEW_SECRET` and `REVALIDATE_SECRET`, then run `bun run dev`. Generate secrets with e.g. `openssl rand -hex 32`.

### Editing content in Strapi (captain)

Admin URL: `https://strapi-7nqfttxqa8e2c0izi9td905q.sambea.ca/admin`. Everything on the site is stored in **Content Manager**; no code changes or redeploys are needed to edit content.

| What you want to change                                               | Where in Strapi                                                                                     | Notes                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                              |
| --------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Site chrome, nav, footer, socials, default SEO                        | **Site Setting** (single type, EN and FR)                                                           | All fields are localized; edit the `en` and `fr` entries separately. Saving is live immediately (single types are not draft-enabled).                                                                                                                                                                                                                                                                                                                                                                              |
| Home / About / Products / Blog page / Blog post labels / Privacy copy | **Home**, **About**, **Products Page**, **Blog Page**, **Blog Post Page**, **Privacy** single types | Pick the locale in the entry header. Components (`hero`, `mission`, `products`, `benefits`, `categoryLabels`, `shareChannels`, etc.) repeat inline. Saving is live immediately.                                                                                                                                                                                                                                                                                                                                    |
| Blog articles                                                         | **Article** collection type                                                                         | Draft & publish enabled. Create/edit the **EN** entry (`title`, `slug` — unique per locale, `excerpt`, `date`, `featured`, `cover`, `content` Markdown, `tags`, `authors`), then create or localize the **FR** entry with the same slug and translated copy. `tags[0]` is the primary category chip, `tags[1]` the secondary topic; `canonicalName` keeps the English tag so search matches both locales. Click **Publish** to make it live; **Unpublish** removes it from `/blog`, article pages and the sitemap. |
| Images / media                                                        | **Media Library**                                                                                   | Upload images and set `alternativeText` (used as the image alt text). Article covers and page images are referenced from entries. Strapi's upload denylist rejects SVG; upload PNG/JPG (GoLooka logos use the pre-rendered PNGs in `public/images/products/`).                                                                                                                                                                                                                                                     |
| Previewing drafts                                                     | **Preview** button (see Strapi-side setup below)                                                    | Opens `/api/preview?secret=...&url=<path>`. Articles preview draft versions; single types are not draft-enabled, so their preview shows the latest saved content uncached. The preview session/token expires after 15 minutes; reopening from Strapi renews it. The preview URL itself embeds the permanent shared `PREVIEW_SECRET` and does not expire, so never share or bookmark it.                                                                                                                            |

### Editing content for agents (no code changes)

Agents edit content through Strapi's **Content Manager REST API** with the admin token (`STRAPI_ADMIN_TOKEN` env or the local token file; never print or commit it). All requests use `Authorization: Bearer $STRAPI_ADMIN_TOKEN`.

```bash
STRAPI=https://strapi-7nqfttxqa8e2c0izi9td905q.sambea.ca

# Read a single type (e.g. Home in French)
curl -sS "$STRAPI/content-manager/single-types/api::home.home?locale=fr" \
  -H "Authorization: Bearer $STRAPI_ADMIN_TOKEN"

# Update a single type (saving publishes immediately). Content Manager PUT
# validates every required field and replaces nested components, so read the
# current entry, drop read-only fields, change the field, and PUT it back.
curl -sS "$STRAPI/content-manager/single-types/api::home.home?locale=fr" \
  -H "Authorization: Bearer $STRAPI_ADMIN_TOKEN" \
  | jq '.data | del(.id, .documentId, .createdAt, .updatedAt, .createdBy, .updatedBy, .locale, .localizations, .publishedAt)
        | .hero.description = "Nouvelle description"' > home-fr.json
curl -sS -X PUT "$STRAPI/content-manager/single-types/api::home.home?locale=fr" \
  -H "Authorization: Bearer $STRAPI_ADMIN_TOKEN" \
  -H 'Content-Type: application/json' --data @home-fr.json

# List articles (draft or published) for a locale
curl -sS "$STRAPI/content-manager/collection-types/api::article.article?locale=en&status=draft&pageSize=100" \
  -H "Authorization: Bearer $STRAPI_ADMIN_TOKEN"

# Update an article, then publish it (documentId comes from the list/create response).
# Top-level scalar fields can be sent partially; include the full component/relation
# arrays (tags, authors) when changing those.
curl -sS -X PUT "$STRAPI/content-manager/collection-types/api::article.article/<documentId>?locale=en" \
  -H "Authorization: Bearer $STRAPI_ADMIN_TOKEN" \
  -H 'Content-Type: application/json' \
  -d '{"title":"Updated title"}'
curl -sS -X POST "$STRAPI/content-manager/collection-types/api::article.article/<documentId>/actions/publish?locale=en" \
  -H "Authorization: Bearer $STRAPI_ADMIN_TOKEN" -H 'Content-Type: application/json' -d '{}'

# Create an article (POST returns the entry with documentId), then publish
curl -sS -X POST "$STRAPI/content-manager/collection-types/api::article.article?locale=en" \
  -H "Authorization: Bearer $STRAPI_ADMIN_TOKEN" \
  -H 'Content-Type: application/json' \
  -d '{"title":"New post","slug":"new-post","excerpt":"...","date":"2026-01-01","content":"Hello","tags":[],"authors":[]}'

# Trigger immediate revalidation after an edit (or wait up to 60s)
curl -sS -X POST "https://www.itraws.com/api/revalidate" \
  -H "x-webhook-secret: $REVALIDATE_SECRET" -H 'Content-Type: application/json' -d '{}'
```

The article create/update/publish flow is the same one used by `scripts/strapi-seed-content.ts`; to create an FR counterpart, `PUT /content-manager/collection-types/api::article.article/<documentId>?locale=fr` with the FR payload and publish with `?locale=fr`.

Bulk/bootstrap sync uses the repo modules as source of truth:

```bash
# create/update components and content types, remove unused starter types
$ bun run cms:sync

# report schema drift without mutating Strapi
$ bun run cms:sync --check

# upload media, then create/update/publish all localized content
$ bun run cms:seed

# seed media and articles only
$ bun scripts/strapi-seed-content.ts --skip-single-types
```

Both scripts read `STRAPI_ADMIN_TOKEN` (Content-Type Builder + Content Manager) or fall back to the local admin token file; the token is never printed. Strapi's upload security denylist rejects SVG, so the GoLooka SVG logos are uploaded from pre-rendered transparent PNGs (`public/images/products/golooka-logo*.png`).

### Strapi-side setup (captain, one-time)

1. **Content API token for the site**: Strapi admin → **Settings → API Tokens → Create new API Token**. Name it e.g. `itraws-website`, type **Read-only**, token duration as preferred, and grant read access for all content types (Articles, Blog Page, Blog Post Page, Home, About, Products Page, Privacy, Site Setting) plus Media Library read if needed. Copy it into `STRAPI_API_TOKEN` in Vercel (Preview + Production) and `.env.local`. The site only needs the Content API (`/api/...`) read path.
2. **Preview button**: configure Strapi's preview URL to `https://www.itraws.com/api/preview?secret=<PREVIEW_SECRET>&url=<path>` (for an FR entry use `/fr/...` or append `&locale=fr`; use `status=published` to exit preview). In Strapi 5 this is done with the admin preview configuration (`config/admin.ts` `preview` handler or Content Manager preview URL setting, then rebuild/restart Strapi). Set the same `PREVIEW_SECRET` in Vercel and Strapi.
3. **Webhook**: Strapi admin → **Settings → Webhooks → Create new webhook**. URL `https://www.itraws.com/api/revalidate`, events `entry.publish`, `entry.unpublish`, `entry.delete`, and custom header `x-webhook-secret: <REVALIDATE_SECRET>` (or append `?secret=<REVALIDATE_SECRET>` to the URL). Set the same `REVALIDATE_SECRET` in Vercel.
4. **Vercel env vars**: `STRAPI_URL`, `STRAPI_API_TOKEN`, `PREVIEW_SECRET`, `REVALIDATE_SECRET` (plus existing Resend vars). Redeploy after changing env vars.

## Routes

| Route                         | Description                                                       |
| ----------------------------- | ----------------------------------------------------------------- |
| `/`                           | Home: hero, mission, GoLooka featured product, latest journal     |
| `/about`                      | About: mission, how we build, our work                            |
| `/products`                   | Products: Victoria Analytica, GoLooka (`#overview`, `#golooka`)   |
| `/blog`                       | Journal archive: featured story, category chips, search           |
| `/blog/<slug>`                | Article page for each published article in Strapi                 |
| `/privacy`                    | Privacy policy (`prose-journal prose-legal`)                      |
| `/fr/...`                     | French equivalents of every route above                           |
| `/design-system`              | Noindex static design-system showcase (excluded from sitemap)     |
| `/sitemap.xml`, `/robots.txt` | Dynamic sitemap from Strapi articles and robots route             |
| `/api/trpc/*`                 | tRPC HTTP endpoint (batch link + superjson)                       |
| `/api/preview`                | Strapi preview entry/exit (signed secret, draft cookie, redirect) |
| `/api/revalidate`             | Strapi webhook: revalidates the `strapi` cache tag                |
| `/api/subscribe`              | POST newsletter endpoint (Resend integration)                     |
| unknown paths                 | Localized 404 page (`app/[locale]/(site)/not-found.tsx`)          |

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

| Variable            | Example                                             | Purpose                                                                                          |
| ------------------- | --------------------------------------------------- | ------------------------------------------------------------------------------------------------ |
| `STRAPI_URL`        | `https://strapi-7nqfttxqa8e2c0izi9td905q.sambea.ca` | Strapi base URL (server-side only)                                                               |
| `STRAPI_API_TOKEN`  | read-only Content API token                         | Strapi Bearer token used by the tRPC content procedures (server-side only, never `NEXT_PUBLIC_`) |
| `PREVIEW_SECRET`    | `openssl rand -hex 32`                              | Shared secret for `/api/preview` and signing short-lived preview tokens                          |
| `REVALIDATE_SECRET` | `openssl rand -hex 32`                              | Shared secret for the Strapi webhook calling `/api/revalidate`                                   |
| `RESEND_API_KEY`    | `re_...`                                            | Resend API key                                                                                   |
| `NEWSLETTER_TO`     | `hello@itraws.com`                                  | Destination inbox                                                                                |
| `NEWSLETTER_FROM`   | `Itraws <newsletter@itraws.com>`                    | Verified sender (defaults to `Itraws <onboarding@resend.dev>`)                                   |

`STRAPI_URL` and `STRAPI_API_TOKEN` are required at runtime for every CMS-backed route; when they are missing, requests fail with a clear configuration error rather than serving stale static content. Next.js image optimization allows the Strapi hosts over HTTPS (`strapi-7nqfttxqa8e2c0izi9td905q.sambea.ca`, `strapi.itraws.com`) plus the `STRAPI_URL` host over its configured protocol when set.

Until `RESEND_API_KEY` and `NEWSLETTER_TO` are set the endpoint responds `503` (`Newsletter signup is not configured`), so the site degrades gracefully with no provider call. The endpoint validates JSON/name/email with `400`, uses a `website` honeypot field (silent `200` without sending), applies basic in-memory per-IP rate limiting (5 requests per minute, `429` + `Retry-After`), and returns a generic `502` without leaking Resend error details. `NEWSLETTER_FROM` defaults to `Itraws <onboarding@resend.dev>`.

The redesigned page frames in Figma do not include a public newsletter form, so the current marketing pages do not render one; the API and the design-system `SubscribeInput` pattern remain available for future use.
