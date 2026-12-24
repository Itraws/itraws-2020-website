# Itraws-2020

> Itraws new website for 2020

Built with Nuxt 4, Vue 3, Pinia and MDC markdown content.

# Where we are

Working on the blog page

## Build Setup

```bash
# install dependencies
$ npm install

# serve with hot reload at localhost:3000
$ npm run dev

# build for production
$ npm run build

# generate static project into .output/public
$ npm run generate

# preview the production build
$ npm run preview
```

Blog posts live in `content/blog/*.md` and are rendered with `@nuxtjs/mdc`.

## Deployment (Vercel)

Push the repository to GitHub and import it in Vercel. Vercel auto-detects Nuxt 4 with zero configuration (`npm run build`), and the SSR output plus `server/api/*` routes deploy as Vercel Functions.

The newsletter form posts to `/api/subscribe`, which emails submissions through Resend. Configure these environment variables in the Vercel project:

| Variable | Example | Purpose |
|---|---|---|
| `NUXT_RESEND_API_KEY` | `re_...` | Resend API key |
| `NUXT_NEWSLETTER_TO` | `hello@itraws.com` | Destination inbox |
| `NUXT_NEWSLETTER_FROM` | `Itraws <newsletter@itraws.com>` | Verified sender (defaults to Resend onboarding sender) |

Until the Resend variables are set the endpoint responds `503` and the form shows an error.

For detailed explanation on how things work, check out [Nuxt docs](https://nuxt.com/docs).
