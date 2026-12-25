# Itraws-2020

> Itraws new website for 2020

Built with Next.js (App Router), React, Tailwind CSS, next-intl and Bun.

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

- Blog posts live in `content/blog/*.md` as plain Markdown with YAML front-matter (`title`, `excerpt`, `date`, `featured`, `feature_image`, `tags`, `authors`). Loaders in `lib/posts.ts` parse and validate them with `gray-matter` and `zod`; Markdown bodies render with `next-mdx-remote/rsc`.
- Page copy (home, about, products, blog, blog post chrome, privacy) lives in typed modules under `content/pages/` with `en` and `fr` variants.
- Site metadata, navigation, footer content, social links and language labels live in `content/site.ts`.
- UI messages for next-intl (navigation chrome, 404) live in `i18n/messages/en.json` and `i18n/messages/fr.json`.

Pages are rendered statically for English (`/`) and French (`/fr/...`). Only the newsletter endpoint (`/api/subscribe`) is dynamic.

## Page designs

The marketing pages implement the Phase 3 Figma frames, adapted responsively (no mobile/tablet frames exist, so 390px and 768px layouts follow the desktop hierarchy):

- **Shared chrome** (`components/Header.tsx`, `components/Footer.tsx`): smoke navigation bar with a current-page indicator on home, underlined active links, locale switch, and a mobile sheet; dark footer with brand signature, slogan and social links. Shared primitives: `PageContainer`, `SectionKicker`, `PhotoPanel`, `AfricaMapPanel`, `JournalCard`, `PostCard`, `EditorialIllustration`.
- **Home** (`/`): hero split with mountain photograph, About Itraws (Africa map panel + mission + three principles), Victoria Analytica dark split, Journal (three latest posts + View all articles).
- **Blog** (`/blog`): masthead, featured story with the layered editorial illustration, archive heading with live post count, category chips and search (client island in `components/BlogArchive.tsx`), two-column grid of all posts, and an empty state.
- **Blog post** (`/blog/[slug]`): breadcrumb hero, publishing details (date, authors, share links), Markdown article body styled with the `prose-journal` layer in `app/globals.css`, and two related posts.
- **Project** (`/products`): Victoria Analytica hero, "How it helps" overview, related journal entry.
- **About** (`/about`): mission split, How we build principles, Our work dark feature.
- **Privacy** (`/privacy`) and **404**: restyled with the same tokens and chrome (no Figma frame).
- **Assets**: photographs and illustration layers live under `public/images/` (copied from Figma); logo marks and canonical brand SVGs stay in `public/brand/`.

## Design system

- **Tokens**: ITRAWS brand colors, type scale, radii, and shadcn/ui semantic variables live in `app/globals.css` (`@theme` blocks mapped to CSS variables). Brand palette metadata for the showcase lives in `lib/design-tokens.ts`.
- **Fonts**: Rufina, Sintony, and Fragment Mono are loaded through `next/font/google` in `app/fonts.ts` with `display: 'swap'` and the latin subset, then mapped to the `--font-display`, `--font-sans`, and `--font-mono` theme tokens in `app/globals.css`.
- **shadcn/ui**: `components.json` configures Tailwind v4 CSS variables and `lib/utils.ts` exposes `cn`. Primitives live in `components/ui` with Button and Badge variants mapped to the brand guide.
- **craft-ds**: `craft-ds/ds.css` is imported after Tailwind and its typography is overridden to the ITRAWS scale. Layout primitives (`Nav`, `Main`, `Section`, `Container`) and `Prose` are wired into the App Router shell and Markdown renderer.
- **Showcase**: `/design-system` renders the palette, type scale, logo/Africa assets, Button and Badge variants, subscribe input, cards, and navigation/footer compositions. It is `noindex` and excluded from the sitemap.
- **Brand assets**: canonical SVGs are copied into `public/brand/`.

## Deployment (Vercel)

Push the repository to GitHub and import it in Vercel. Vercel detects Next.js automatically (`bun run build`).

The `/api/subscribe` endpoint accepts newsletter signups and emails submissions through Resend. Configure these environment variables in the Vercel project:

| Variable          | Example                          | Purpose                                                        |
| ----------------- | -------------------------------- | -------------------------------------------------------------- |
| `RESEND_API_KEY`  | `re_...`                         | Resend API key                                                 |
| `NEWSLETTER_TO`   | `hello@itraws.com`               | Destination inbox                                              |
| `NEWSLETTER_FROM` | `Itraws <newsletter@itraws.com>` | Verified sender (defaults to `Itraws <onboarding@resend.dev>`) |

Until `RESEND_API_KEY` and `NEWSLETTER_TO` are set the endpoint responds `503` (`Newsletter signup is not configured`). The endpoint also supports a `website` honeypot field and basic in-memory per-IP rate limiting (5 requests per minute).
