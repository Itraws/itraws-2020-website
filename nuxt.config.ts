import { readdirSync } from 'node:fs'
import { resolve } from 'node:path'

const blogSlugs = readdirSync(resolve(process.cwd(), 'content/blog'))
  .filter((file: string) => file.endsWith('.md'))
  .map((file: string) => file.replace(/\.md$/, ''))

const localized = (path: string) => [path, `/fr${path === '/' ? '' : path}`]

const prerenderRoutes = [
  ...localized('/'),
  ...localized('/about'),
  ...localized('/blog'),
  ...localized('/privacy'),
  ...blogSlugs.flatMap((slug: string) => localized(`/blog/${slug}`)),
]

export default defineNuxtConfig({
  compatibilityDate: '2025-07-15',
  devtools: { enabled: false },

  modules: [
    '@nuxtjs/tailwindcss',
    '@nuxtjs/i18n',
    '@nuxtjs/sitemap',
    '@nuxtjs/mdc',
    '@pinia/nuxt',
  ],

  css: [
    '~/assets/scss/main.scss',
    '@fortawesome/fontawesome-svg-core/styles.css',
  ],

  components: [{ path: '~/components', pathPrefix: false }],

  plugins: ['~/plugins/fontawesome.ts'],

  site: {
    url: 'https://www.itraws.com',
  },

  i18n: {
    baseUrl: 'https://www.itraws.com',
    locales: [
      { code: 'en', name: 'English', language: 'en-US', file: 'en.json' },
      { code: 'fr', name: 'Francais', language: 'fr-FR', file: 'fr.json' },
    ],
    langDir: 'locales',
    defaultLocale: 'en',
    strategy: 'prefix_except_default',
    detectBrowserLanguage: false,
  },

  mdc: {
    highlight: false,
  },

  runtimeConfig: {
    resendApiKey: '',
    newsletterFrom: 'Itraws <onboarding@resend.dev>',
    newsletterTo: '',
  },

  nitro: {
    prerender: {
      crawlLinks: true,
      routes: prerenderRoutes,
      failOnError: true,
    },
  },

  app: {
    head: {
      meta: [
        { charset: 'utf-8' },
        { name: 'viewport', content: 'width=device-width, initial-scale=1' },
      ],
    },
  },
})
