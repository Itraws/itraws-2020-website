import { afterEach, beforeEach, describe, expect, test } from 'bun:test'
import { createCallerFactory, createTRPCContext } from '../trpc/init'
import { appRouter } from '../trpc/routers/_app'
import {
  ARTICLE_FIXTURES,
  CATEGORY_LABELS_EN,
  CATEGORY_LABELS_FR,
  createStrapiFetchHandler,
  type StrapiFetchHandler,
} from './fixtures/strapi'

const ENV_KEYS = ['STRAPI_URL', 'STRAPI_API_TOKEN'] as const
const BASE_URL = 'https://strapi.example.test'
const TOKEN = 'test-read-token'
const originalFetch = globalThis.fetch

let savedEnv: Partial<Record<(typeof ENV_KEYS)[number], string | undefined>> = {}
let handler: StrapiFetchHandler

const createCaller = createCallerFactory(appRouter)

function caller() {
  return createCaller(createTRPCContext({ headers: new Headers({ 'x-test': '1' }) }))
}

beforeEach(() => {
  savedEnv = {}
  for (const key of ENV_KEYS) {
    savedEnv[key] = process.env[key]
  }
  process.env.STRAPI_URL = BASE_URL
  process.env.STRAPI_API_TOKEN = TOKEN
  handler = createStrapiFetchHandler()
  globalThis.fetch = handler.fetchImpl as unknown as typeof fetch
})

afterEach(() => {
  globalThis.fetch = originalFetch
  for (const key of ENV_KEYS) {
    const value = savedEnv[key]
    if (value === undefined) {
      delete process.env[key]
    } else {
      process.env[key] = value
    }
  }
})

describe('content tRPC router contract', () => {
  test('getSiteSettings returns meta, navigation, footer and social links for both locales', async () => {
    const en = await caller().content.getSiteSettings({ locale: 'en' })
    expect(en.meta.title).toBe('Itraws')
    expect(en.meta.metaImage).toBe(`${BASE_URL}/uploads/og-image.png`)
    expect(en.navigation.main).toEqual([
      { label: 'About', href: '/about' },
      { label: 'Products & Services', href: '/products' },
      { label: 'Journal', href: '/blog' },
    ])
    expect(en.languageLabel).toBe('FRANÇAIS')
    expect(en.footer.privacyLink).toEqual({ label: 'Privacy policy ↗', href: '/privacy' })
    expect(en.socialLinks).toEqual([
      { name: 'Twitter', url: 'https://twitter.com/itraws', display: true },
      { name: 'Facebook', url: 'https://facebook.com/itraws', display: false },
      { name: 'Linkedin', url: 'https://linkedin.com/company/itraws', display: true },
      {
        name: 'Youtube',
        url: 'https://www.youtube.com/channel/UCtJSf86amJEgOnVWtfgGuTA',
        display: true,
      },
      { name: 'Github', url: 'https://github.com/itraws', display: true },
    ])

    const fr = await caller().content.getSiteSettings({ locale: 'fr' })
    expect(fr.navigation.main[0]).toEqual({ label: 'À propos', href: '/about' })
    expect(fr.languageLabel).toBe('ENGLISH')
    expect(fr.footer.copyright).toBe('© Itraws. Tous droits réservés.')

    const siteSettingCalls = handler.calls.filter((call) =>
      call.url.pathname.startsWith('/api/site-setting'),
    )
    expect(siteSettingCalls.map((call) => call.url.searchParams.get('locale'))).toEqual([
      'en',
      'fr',
    ])
    expect(siteSettingCalls[0]!.url.searchParams.get('populate[0]')).toBe('metaImage')
    expect(siteSettingCalls[0]!.url.searchParams.get('populate[5]')).toBe('socialLinks')
    const headers = new Headers(siteSettingCalls[0]!.init?.headers)
    expect(headers.get('Authorization')).toBe(`Bearer ${TOKEN}`)
    expect(siteSettingCalls[0]!.init?.next).toEqual({ revalidate: 60, tags: ['strapi'] })
  })

  test('getHome returns mapped home content with absolute Strapi media URLs', async () => {
    const en = await caller().content.getHome({ locale: 'en' })
    expect(en.metaTitle).toBe('Itraws - Software and business tools for Africa.')
    expect(en.hero.image).toEqual({
      src: `${BASE_URL}/uploads/mountain-landscape.jpg`,
      alt: 'Mountain landscape at dusk under a calm sky',
      caption: 'THE ROAD AHEAD',
    })
    expect(en.product.logo).toEqual({
      src: `${BASE_URL}/uploads/golooka-logo-light.png`,
      alt: 'GoLooka',
      width: 200,
      height: 48,
    })
    expect(en.product.image.width).toBe(2736)
    expect(en.product.image.height).toBe(1824)
    expect(en.product.action).toEqual({ label: 'Meet GoLooka', href: '/products#golooka' })

    const fr = await caller().content.getHome({ locale: 'fr' })
    expect(fr.metaTitle).toBe('Itraws - Des outils logiciels et métier pour l’Afrique.')
    expect(fr.hero.headline).toBe('Bâtir l’avenir de l’Afrique.')
  })

  test('getAbout, getProducts, getBlogPage, getBlogPostPage and getPrivacy map single types', async () => {
    const c = caller()
    const [about, products, blogPage, blogPostPage, privacy] = await Promise.all([
      c.content.getAbout({ locale: 'en' }),
      c.content.getProducts({ locale: 'en' }),
      c.content.getBlogPage({ locale: 'en' }),
      c.content.getBlogPostPage({ locale: 'en' }),
      c.content.getPrivacy({ locale: 'en' }),
    ])

    expect(about.approach.principles).toHaveLength(3)
    expect(products.products.map((product) => product.anchor)).toEqual(['overview', 'golooka'])
    expect(blogPage.categoryLabels).toEqual(CATEGORY_LABELS_EN)
    expect(blogPage.archive.readPostLabel).toBe('Read article')
    expect(blogPostPage.shareChannels).toEqual(['Facebook', 'Twitter', 'LinkedIn'])
    expect(privacy.markdown).toContain('## Overview')

    const blogPageFr = await c.content.getBlogPage({ locale: 'fr' })
    expect(blogPageFr.categoryLabels).toEqual(CATEGORY_LABELS_FR)
    expect(blogPageFr.archive.heading).toBe('Tous les articles')
  })

  test('getPosts returns sorted summaries with categories and no article bodies', async () => {
    const en = await caller().content.getPosts({ locale: 'en' })
    expect(en.posts).toHaveLength(8)
    expect(en.posts[0]?.slug).toBe('building-infrastructural-technology-for-africa')
    expect('body' in (en.posts[0] as object)).toBe(false)
    expect(en.categories).toEqual([
      'All',
      'Podcast',
      'Blog post',
      'Publication',
      'News',
      'Open source',
    ])

    const fr = await caller().content.getPosts({ locale: 'fr' })
    expect(fr.posts).toHaveLength(8)
    expect(fr.posts[0]?.title).toBe('FR - Building infrastructural technology for Africa')
    expect(fr.posts[0]?.tags[0]).toEqual({
      name: 'Article',
      slug: 'blog-post',
      canonicalName: 'Blog post',
    })
    expect(fr.categories).toEqual(en.categories)
  })

  test('getArticleBySlug returns the article and related summaries, or null when missing', async () => {
    const existing = await caller().content.getArticleBySlug({
      locale: 'en',
      slug: 'introducing-victoria-analytica',
    })
    expect(existing?.article.title).toBe('Introducing Victoria Analytica')
    expect(existing?.article.body).toContain('introducing-victoria-analytica')
    expect(existing?.article.featureImage).toBe(`${BASE_URL}/uploads/port-infrastructure.jpg`)
    expect(existing?.related.map((post) => post.slug)).toEqual([
      'golooka-discovery-for-local-commerce',
      'building-infrastructural-technology-for-africa',
    ])
    expect(existing?.related.every((post) => !('body' in post))).toBe(true)

    const articleCallsBefore = handler.calls.length
    const missing = await caller().content.getArticleBySlug({
      locale: 'en',
      slug: 'does-not-exist',
    })
    expect(missing).toBeNull()
    const articleCalls = handler.calls
      .slice(articleCallsBefore)
      .filter((call) => call.url.pathname === '/api/articles')
    expect(articleCalls).toHaveLength(1)
    expect(articleCalls[0]!.url.searchParams.get('filters[slug][$eq]')).toBe('does-not-exist')
  })

  test('getArticleAlternates resolves localized slugs by documentId and omits missing counterparts', async () => {
    const base = ARTICLE_FIXTURES.en.find(
      (article) => article.slug === 'introducing-victoria-analytica',
    )!
    const second = ARTICLE_FIXTURES.en.find((article) => article.slug === 'open-source-at-itraws')!
    const frBase = ARTICLE_FIXTURES.fr.find(
      (article) => article.slug === 'introducing-victoria-analytica',
    )!
    globalThis.fetch = createStrapiFetchHandler({
      en: [
        { ...base, documentId: 'doc-shared', slug: 'en-article', locale: 'en' },
        { ...second, documentId: 'doc-en-only', slug: 'en-only', locale: 'en' },
      ],
      fr: [{ ...frBase, documentId: 'doc-shared', slug: 'fr-article', locale: 'fr' }],
    }).fetchImpl as unknown as typeof fetch

    const c = caller().content
    expect(await c.getArticleAlternates({ locale: 'en', slug: 'en-article' })).toEqual({
      en: 'en-article',
      fr: 'fr-article',
    })
    expect(await c.getArticleAlternates({ locale: 'fr', slug: 'fr-article' })).toEqual({
      fr: 'fr-article',
      en: 'en-article',
    })
    expect(await c.getArticleAlternates({ locale: 'en', slug: 'en-only' })).toEqual({
      en: 'en-only',
    })
    expect(await c.getArticleAlternates({ locale: 'en', slug: 'missing' })).toEqual({})
  })

  test('validates locale and slug inputs', async () => {
    const c = caller()
    await expect(c.content.getHome({ locale: 'de' as 'en' })).rejects.toThrow()
    await expect(c.content.getArticleBySlug({ locale: 'en', slug: '' })).rejects.toThrow()
    await expect(c.content.getArticleAlternates({ locale: 'en', slug: '' })).rejects.toThrow()
  })

  test('propagates Strapi auth failures instead of rendering stale content', async () => {
    globalThis.fetch = (async () =>
      Response.json({ error: 'Unauthorized' }, { status: 401 })) as unknown as typeof fetch

    await expect(caller().content.getHome({ locale: 'en' })).rejects.toThrow(/401/)
  })

  test('reports missing Strapi configuration loudly', async () => {
    delete process.env.STRAPI_URL
    delete process.env.STRAPI_API_TOKEN

    await expect(caller().content.getPosts({ locale: 'en' })).rejects.toThrow(
      /STRAPI_URL.*STRAPI_API_TOKEN/,
    )
  })
})
