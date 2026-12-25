import { describe, expect, test } from 'bun:test'
import { existsSync } from 'node:fs'
import path from 'node:path'
import { blogPageContent } from '../content/pages/blog'
import { homeContent } from '../content/pages/home'
import { privacyContent } from '../content/pages/privacy'
import { productsContent } from '../content/pages/products'
import {
  MEDIA_ASSETS,
  LOCALES,
  buildAboutPayload,
  buildArticlePayload,
  buildBlogPagePayload,
  buildBlogPostPagePayload,
  buildHomePayload,
  buildPrivacyPayload,
  buildProductsPayload,
  buildSiteSettingPayload,
  createSeedSummary,
  formatSeedSummary,
  loadPosts,
  localizeArticleTag,
  planArticleSync,
  seedContent,
  type MediaIdMap,
} from '../scripts/strapi-seed-content'

const MEDIA_IDS: MediaIdMap = Object.fromEntries(
  MEDIA_ASSETS.map((asset, index) => [asset.src, index + 1]),
)

const EXPECTED_MEDIA_SOURCES = [
  '/images/home/mountain-landscape.jpg',
  '/images/shared/port-infrastructure.jpg',
  '/images/products/golooka-logo.svg',
  '/images/products/golooka-logo-light.svg',
  '/images/products/golooka-hero-screenshot.png',
  '/images/products/victoria-analytica-logo.png',
  '/images/og-image.png',
]

describe('seed media assets', () => {
  test('lists the seven source images with existing files', () => {
    expect(MEDIA_ASSETS.map((asset) => asset.src)).toEqual(EXPECTED_MEDIA_SOURCES)
    const repoRoot = path.resolve(import.meta.dir, '..')
    for (const asset of MEDIA_ASSETS) {
      expect(existsSync(path.join(repoRoot, asset.file)), asset.file).toBe(true)
      expect(asset.alternativeText.trim().length, asset.src).toBeGreaterThan(0)
      expect(asset.mime.startsWith('image/'), asset.src).toBe(true)
    }
  })
})

describe('article seed transforms', () => {
  test('localizes French tag names and keeps the canonical English name', () => {
    expect(localizeArticleTag({ name: 'Blog post', slug: 'blog-post' }, 'en')).toEqual({
      name: 'Blog post',
      slug: 'blog-post',
      canonicalName: 'Blog post',
    })
    const expectedFrench: Record<string, string> = {
      'Blog post': 'Article',
      News: 'Actualités',
      Product: 'Produit',
      Engineering: 'Ingénierie',
      Culture: 'Culture',
      Publication: 'Publication',
      'Open source': 'Open source',
      Podcast: 'Podcast',
    }
    for (const [english, french] of Object.entries(expectedFrench)) {
      const localized = localizeArticleTag(
        { name: english, slug: english.toLowerCase().replace(/\s+/g, '-') },
        'fr',
      )
      expect(localized.name, english).toBe(french)
      expect(localized.canonicalName, english).toBe(english)
      expect(localized.slug, english).toBe(english.toLowerCase().replace(/\s+/g, '-'))
    }
  })

  test('loads all eight posts and builds EN/FR payloads', async () => {
    const posts = await loadPosts()
    expect(posts).toHaveLength(8)
    expect(posts[0]?.slug).toBe('building-infrastructural-technology-for-africa')
    expect(posts[0]?.featured).toBe(true)

    for (const post of posts) {
      const en = buildArticlePayload(post, 'en', MEDIA_IDS)
      const fr = buildArticlePayload(post, 'fr', MEDIA_IDS)

      expect(en).toMatchObject({
        title: post.title,
        slug: post.slug,
        excerpt: post.excerpt,
        date: post.date,
        featured: post.featured,
        cover: null,
      })
      expect(en.content).toBe(post.body)
      expect(en.content).toBe(fr.content)
      expect(en.authors).toEqual(
        post.authors.map((author) => ({ authorId: author.id, name: author.name })),
      )

      const enTags = en.tags as Array<{ name: string; slug: string; canonicalName: string }>
      const frTags = fr.tags as Array<{ name: string; slug: string; canonicalName: string }>
      expect(enTags).toEqual(
        post.tags.map((tag) => ({
          name: tag.name,
          slug: tag.slug,
          canonicalName: tag.name,
        })),
      )
      expect(frTags).toEqual(
        post.tags.map((tag) => ({
          name: blogPageContent.fr.categoryLabels[tag.name] ?? tag.name,
          slug: tag.slug,
          canonicalName: tag.name,
        })),
      )
    }
  })
})

describe('single type seed payloads', () => {
  test('site settings include metadata, navigation, language label and footer', () => {
    const en = buildSiteSettingPayload('en', MEDIA_IDS)
    const fr = buildSiteSettingPayload('fr', MEDIA_IDS)

    expect(en.title).toBe('Itraws')
    expect(en.metaImage).toBe(MEDIA_IDS['/images/og-image.png'])
    expect(en.metaImageWidth).toBe(2039)
    expect(en.metaImageHeight).toBe(1115)
    expect(en.navigation).toHaveLength(3)
    expect(en.languageLabel).toBe('FRANÇAIS')
    expect(fr.languageLabel).toBe('ENGLISH')
    expect(en.footer).toMatchObject({
      socials: [
        {
          label: 'LinkedIn',
          href: 'https://linkedin.com/company/itraws',
          display: true,
        },
        { label: 'GitHub', href: 'https://github.com/itraws', display: true },
      ],
      privacyLink: { label: 'Privacy policy ↗', href: '/privacy' },
    })
    expect(en.socialLinks).toEqual([
      { label: 'Twitter', href: 'https://twitter.com/itraws', display: true },
      { label: 'Facebook', href: 'https://facebook.com/itraws', display: false },
      {
        label: 'Linkedin',
        href: 'https://linkedin.com/company/itraws',
        display: true,
      },
      {
        label: 'Youtube',
        href: 'https://www.youtube.com/channel/UCtJSf86amJEgOnVWtfgGuTA',
        display: true,
      },
      { label: 'Github', href: 'https://github.com/itraws', display: true },
    ])
  })

  test('home payload maps media ids, logos and principles', () => {
    const en = buildHomePayload('en', MEDIA_IDS)
    const hero = en.hero as {
      image: { image: number; caption: string }
      primaryAction: { href: string }
    }
    expect(hero.image).toEqual({
      image: MEDIA_IDS['/images/home/mountain-landscape.jpg'],
      caption: 'THE ROAD AHEAD',
    })
    expect(hero.primaryAction.href).toBe('/about')

    const product = en.product as {
      logo: { image: number; width: number; height: number; alt: string }
      image: { image: number; caption: string }
    }
    expect(product.logo).toEqual({
      image: MEDIA_IDS['/images/products/golooka-logo-light.svg'],
      width: 200,
      height: 48,
      alt: 'GoLooka',
    })
    expect(product.image).toEqual({
      image: MEDIA_IDS['/images/products/golooka-hero-screenshot.png'],
      caption: 'JOBS / TALENT / OPPORTUNITY',
    })

    const mission = en.mission as { principles: Array<{ index: string; title: string }> }
    expect(mission.principles).toHaveLength(3)
    expect(mission.principles[0]).toEqual({ index: '01', title: 'Reliable foundations' })
  })

  test('about payload maps hero, approach and work', () => {
    const fr = buildAboutPayload('fr', MEDIA_IDS)
    const work = fr.work as {
      image: { image: number; caption: string }
      action: { href: string }
    }
    expect(work.image).toEqual({
      image: MEDIA_IDS['/images/shared/port-infrastructure.jpg'],
      caption: 'DONNÉES / OPÉRATIONS / DÉCISIONS',
    })
    expect(work.action.href).toBe('/products')
    const approach = fr.approach as { principles: unknown[] }
    expect(approach.principles).toHaveLength(3)
  })

  test('products payload keeps both showcases, geometry and link targets', () => {
    const en = buildProductsPayload('en', MEDIA_IDS)
    const products = en.products as Array<{
      anchor: string
      logo: { image: number; width: number; height: number; alt: string }
      imagePosition: string
      image: { image: number; caption: string }
      benefits: unknown[]
      journalAction: { href: string }
    }>
    expect(products).toHaveLength(2)
    expect(products.map((product) => product.anchor)).toEqual(['overview', 'golooka'])
    expect(products.map((product) => product.imagePosition)).toEqual(['center', 'top'])
    expect(products[0]?.logo).toEqual({
      image: MEDIA_IDS['/images/products/victoria-analytica-logo.png'],
      width: 820,
      height: 400,
      alt: 'Victoria Analytica',
    })
    expect(products[1]?.logo).toEqual({
      image: MEDIA_IDS['/images/products/golooka-logo.svg'],
      width: 200,
      height: 48,
      alt: 'GoLooka',
    })
    expect(products[0]?.image).toEqual({
      image: MEDIA_IDS['/images/shared/port-infrastructure.jpg'],
      caption: 'DATA / OPERATIONS / DECISIONS',
    })
    expect(products[1]?.benefits).toHaveLength(3)
    expect(products[1]?.journalAction.href).toBe('/blog/golooka-discovery-for-local-commerce')
  })

  test('blog page payload preserves category label keys and order', () => {
    const en = buildBlogPagePayload('en')
    const fr = buildBlogPagePayload('fr')
    const enLabels = en.categoryLabels as Array<{ key: string; label: string }>
    const frLabels = fr.categoryLabels as Array<{ key: string; label: string }>

    expect(enLabels.map((entry) => entry.key)).toEqual([
      'All',
      'Blog post',
      'News',
      'Publication',
      'Open source',
      'Podcast',
      'Product',
      'Engineering',
      'Culture',
    ])
    expect(frLabels).toContainEqual({ key: 'Blog post', label: 'Article' })
    expect(frLabels).toContainEqual({ key: 'Engineering', label: 'Ingénierie' })
    expect(en.masthead).toEqual({
      label: 'THE ITRAWS JOURNAL',
      title: 'Blog',
      introduction: 'Ideas on building technology for Africa, from the people building it.',
    })
    expect(en.archive).toMatchObject({ heading: 'All posts', readPostLabel: 'Read article' })
  })

  test('single type payloads populate every schema-required component', () => {
    const siteSetting = buildSiteSettingPayload('en', MEDIA_IDS)
    const home = buildHomePayload('en', MEDIA_IDS)
    const about = buildAboutPayload('en', MEDIA_IDS)
    const products = buildProductsPayload('en', MEDIA_IDS)
    const blogPage = buildBlogPagePayload('en')
    const privacy = buildPrivacyPayload('en')

    expect(siteSetting.footer).toBeTruthy()
    for (const field of ['hero', 'mission', 'product', 'journal']) {
      expect(home[field], `home.${field}`).toBeTruthy()
    }
    expect(home.product).toMatchObject({
      logo: expect.anything(),
      image: expect.anything(),
    })
    for (const field of ['hero', 'approach', 'work']) {
      expect(about[field], `about.${field}`).toBeTruthy()
    }
    expect(about.work).toMatchObject({ image: expect.anything() })
    for (const product of Array.isArray(products.products) ? products.products : []) {
      expect(product).toMatchObject({
        logo: expect.anything(),
        image: expect.anything(),
      })
    }
    for (const field of ['masthead', 'featured', 'archive']) {
      expect(blogPage[field], `blog-page.${field}`).toBeTruthy()
    }
    expect(privacy.hero).toBeTruthy()
  })

  test('blog post page chrome keeps share channel order', () => {
    const en = buildBlogPostPagePayload('en')
    const fr = buildBlogPostPagePayload('fr')
    for (const payload of [en, fr]) {
      expect(payload.shareChannels).toEqual([
        { label: 'Facebook' },
        { label: 'Twitter' },
        { label: 'LinkedIn' },
      ])
    }
    expect(en.illustrationAlt).toContain('Editorial illustration')
  })

  test('privacy payload carries hero and markdown for both locales', () => {
    for (const locale of LOCALES) {
      const payload = buildPrivacyPayload(locale)
      expect(payload.markdown).toBe(privacyContent[locale].markdown)
      expect((payload.hero as { headline: string }).headline.length).toBeGreaterThan(0)
    }
  })
})

describe('article sync planning', () => {
  const payload = { title: 'Post', slug: 'post' }
  const matching = { id: 1, title: 'Post', slug: 'post', documentId: 'doc-1' }

  test('creates when neither draft nor published exists', () => {
    expect(planArticleSync(payload, null, null)).toBe('create')
  })

  test('updates when draft differs or is missing while published exists', () => {
    expect(planArticleSync(payload, { title: 'Old', slug: 'post' }, matching)).toBe('update')
    expect(planArticleSync(payload, null, matching)).toBe('update')
  })

  test('publishes when the draft matches but published is missing or stale', () => {
    expect(planArticleSync(payload, matching, null)).toBe('publish')
    expect(planArticleSync(payload, matching, { title: 'Old', slug: 'post' })).toBe('publish')
  })

  test('skips when draft and published both match', () => {
    expect(planArticleSync(payload, matching, matching)).toBe('skip')
  })
})

interface StoredArticle {
  documentId: string
  locale: 'en' | 'fr'
  body: Record<string, unknown>
}

function createFakeStrapi() {
  const uploads = MEDIA_ASSETS.map((asset, index) => ({
    id: index + 1,
    name: path.basename(asset.file),
    alternativeText: asset.alternativeText,
  }))
  const singles = new Map<string, Record<string, unknown>>()
  const drafts: StoredArticle[] = []
  const published: StoredArticle[] = []
  const publishCalls: string[] = []

  const fetchImpl = async (input: RequestInfo | URL, init?: RequestInit) => {
    const url = new URL(String(input))
    const method = init?.method ?? 'GET'
    const json = (body: unknown, status = 200) =>
      new Response(JSON.stringify(body), {
        status,
        headers: { 'Content-Type': 'application/json' },
      })
    const body = typeof init?.body === 'string' ? JSON.parse(init.body) : undefined

    if (url.pathname === '/admin/init') return json({ ok: true })
    if (url.pathname === '/upload/files') {
      return json({ results: uploads, pagination: { pageCount: 1, total: uploads.length } })
    }
    if (url.pathname === '/upload') throw new Error('Unexpected media upload')

    const singleMatch = url.pathname.match(/^\/content-manager\/single-types\/(.+)$/)
    if (singleMatch) {
      if (url.pathname.endsWith('/actions/publish')) {
        publishCalls.push(url.pathname)
        return json({ data: {} })
      }
      const uid = singleMatch[1]!
      const locale = url.searchParams.get('locale') ?? 'en'
      const key = `${uid}:${locale}`
      const stored = singles.get(key)
      if (method === 'GET') {
        return stored
          ? json({ data: stored })
          : json({ data: null, error: { status: 404, message: 'Not Found' } }, 404)
      }
      if (method === 'PUT') {
        const next = { ...body, documentId: 'single-doc', locale }
        singles.set(key, next)
        return json({ data: next })
      }
    }

    const publishMatch = url.pathname.match(
      /^\/content-manager\/collection-types\/api::article\.article\/([^/]+)\/actions\/publish$/,
    )
    if (publishMatch) {
      const documentId = publishMatch[1]!
      const locale = (url.searchParams.get('locale') ?? 'en') as 'en' | 'fr'
      const draft = drafts.find(
        (entry) => entry.documentId === documentId && entry.locale === locale,
      )
      if (!draft) return json({ error: { message: 'Not Found' } }, 404)
      const index = published.findIndex(
        (entry) => entry.documentId === documentId && entry.locale === locale,
      )
      const publishedEntry = { ...draft, body: { ...draft.body } }
      if (index === -1) published.push(publishedEntry)
      else published[index] = publishedEntry
      publishCalls.push(`${url.pathname}?locale=${locale}`)
      return json({ data: { ...draft.body, documentId, publishedAt: '2026-01-01T00:00:00Z' } })
    }

    const articleBase = '/content-manager/collection-types/api::article.article'
    if (url.pathname.startsWith(articleBase)) {
      const rest = url.pathname.slice(articleBase.length)
      const locale = (url.searchParams.get('locale') ?? 'en') as 'en' | 'fr'
      if (method === 'GET' && rest === '') {
        const status = url.searchParams.get('status') ?? 'draft'
        const source = status === 'published' ? published : drafts
        const results = source
          .filter((entry) => entry.locale === locale)
          .map((entry) => ({
            ...entry.body,
            documentId: entry.documentId,
            publishedAt: status === 'published' ? '2026-01-01T00:00:00Z' : null,
          }))
        return json({ results, pagination: { pageCount: 1, total: results.length } })
      }
      if (method === 'POST' && rest === '') {
        const documentId = `doc-${String(body?.slug)}`
        const entry: StoredArticle = { documentId, locale, body: { ...body } }
        drafts.push(entry)
        return json({ data: { ...entry.body, documentId } }, 201)
      }
      const docMatch = rest.match(/^\/([^/]+)$/)
      if (method === 'PUT' && docMatch) {
        const documentId = docMatch[1]!
        const index = drafts.findIndex(
          (entry) => entry.documentId === documentId && entry.locale === locale,
        )
        const entry: StoredArticle = { documentId, locale, body: { ...body } }
        if (index === -1) drafts.push(entry)
        else drafts[index] = entry
        return json({ data: { ...entry.body, documentId } })
      }
    }

    throw new Error(`Unexpected request: ${method} ${url.pathname}${url.search}`)
  }

  return { fetchImpl, singles, drafts, published, publishCalls }
}

describe('seedContent idempotency and publication', () => {
  test('does not publish single types and skips unchanged published articles', async () => {
    const fake = createFakeStrapi()
    const first = await seedContent({
      baseUrl: 'https://cms.example.com',
      token: 'test-token',
      fetchImpl: fake.fetchImpl,
    })

    expect(first.media.reused).toBe(7)
    expect(first.media.uploaded).toBe(0)
    expect(first.singleTypes.created).toHaveLength(14)
    expect(first.singleTypes.updated).toHaveLength(0)
    expect(fake.publishCalls.some((call) => call.includes('/single-types/'))).toBe(false)
    expect(fake.publishCalls).toHaveLength(16)
    expect(first.articles.enCreated).toBe(8)
    expect(first.articles.frCreated).toBe(8)
    expect(first.articles.published).toBe(16)
    expect(fake.drafts).toHaveLength(16)
    expect(fake.published).toHaveLength(16)

    const second = await seedContent({
      baseUrl: 'https://cms.example.com',
      token: 'test-token',
      fetchImpl: fake.fetchImpl,
    })

    expect(second.singleTypes.created).toHaveLength(0)
    expect(second.singleTypes.updated).toHaveLength(0)
    expect(second.singleTypes.skipped).toHaveLength(14)
    expect(second.articles.enSkipped).toBe(8)
    expect(second.articles.frSkipped).toBe(8)
    expect(second.articles.published).toBe(0)
    expect(fake.publishCalls).toHaveLength(16)
    expect(fake.drafts).toHaveLength(16)
    expect(fake.published).toHaveLength(16)
  })
})

describe('seed summary', () => {
  test('formats counts without secrets', () => {
    const summary = createSeedSummary()
    summary.media.uploaded = 7
    summary.media.total = 7
    summary.singleTypes.created = ['home.home:en', 'home.home:fr']
    summary.articles.enCreated = 8
    summary.articles.frCreated = 8
    summary.articles.total = 8
    const text = formatSeedSummary(summary)
    expect(text).toContain('media: 7 uploaded, 0 reused, 0 alt updated (7 total)')
    expect(text).toContain('single types: 2 created')
    expect(text).toContain('en 8 created')
    expect(text).toContain('fr 8 created')
  })

  test('home and products copy stays aligned with source content', () => {
    expect(buildHomePayload('en', MEDIA_IDS).metaTitle).toBe(homeContent.en.metaTitle)
    expect(buildProductsPayload('fr', MEDIA_IDS).heading).toBe(productsContent.fr.heading)
  })
})
