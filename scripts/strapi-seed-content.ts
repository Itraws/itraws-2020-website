#!/usr/bin/env bun
/**
 * Idempotently seeds the Itraws content and media into Strapi using the
 * Content Manager and admin upload APIs.
 *
 * Usage:
 *   bun scripts/strapi-seed-content.ts
 *
 * The admin token is read from STRAPI_ADMIN_TOKEN or the local token file and
 * is never printed.
 */
import { readdir, readFile } from 'node:fs/promises'
import path from 'node:path'
import type { BlogPost, CaptionedImage, LogoContent, PageLink } from '../content/types'
import { aboutContent } from '../content/pages/about'
import { blogPageContent, blogPostPageContent } from '../content/pages/blog'
import { homeContent } from '../content/pages/home'
import { privacyContent } from '../content/pages/privacy'
import { productsContent } from '../content/pages/products'
import {
  footerContent,
  languageLabel,
  navigation,
  siteSettings,
  socialLinks,
} from '../content/site'
import type { AppLocale } from '../i18n/routing'
import { parsePost } from '../lib/posts'
import {
  createStrapiAdminFetch,
  matchesContent,
  requestJson,
  requestJsonOrNull,
  resolveStrapiAdminToken,
  resolveStrapiUrl,
  waitForStrapiReady,
  type FetchImpl,
  type JsonObject,
} from './lib/strapi-admin'

export const LOCALES: AppLocale[] = ['en', 'fr']

const REPO_ROOT = path.resolve(import.meta.dir, '..')

export interface MediaAsset {
  src: string
  file: string
  alternativeText: string
  mime: string
}

export const MEDIA_ASSETS: MediaAsset[] = [
  {
    src: '/images/home/mountain-landscape.jpg',
    file: 'public/images/home/mountain-landscape.jpg',
    alternativeText: 'Mountain landscape at dusk under a calm sky',
    mime: 'image/jpeg',
  },
  {
    src: '/images/shared/port-infrastructure.jpg',
    file: 'public/images/shared/port-infrastructure.jpg',
    alternativeText: 'Port cranes standing over a busy harbour at dusk',
    mime: 'image/jpeg',
  },
  {
    // Strapi's upload security denylist rejects image/svg+xml, so the SVG
    // logos are uploaded as pre-rendered transparent PNGs (800x192).
    src: '/images/products/golooka-logo.svg',
    file: 'public/images/products/golooka-logo.png',
    alternativeText: 'GoLooka',
    mime: 'image/png',
  },
  {
    src: '/images/products/golooka-logo-light.svg',
    file: 'public/images/products/golooka-logo-light.png',
    alternativeText: 'GoLooka',
    mime: 'image/png',
  },
  {
    src: '/images/products/golooka-hero-screenshot.png',
    file: 'public/images/products/golooka-hero-screenshot.png',
    alternativeText: 'GoLooka job search interface showing job listings from cities across Africa',
    mime: 'image/png',
  },
  {
    src: '/images/products/victoria-analytica-logo.png',
    file: 'public/images/products/victoria-analytica-logo.png',
    alternativeText: 'Victoria Analytica',
    mime: 'image/png',
  },
  {
    src: '/images/og-image.png',
    file: 'public/images/og-image.png',
    alternativeText: 'Itraws',
    mime: 'image/png',
  },
]

export type MediaIdMap = Record<string, number>

function requireMedia(media: MediaIdMap, src: string): number {
  const id = media[src]
  if (!id) throw new Error(`Missing uploaded media id for ${src}`)
  return id
}

const toLink = (link: PageLink): PageLink => ({
  label: link.label,
  href: link.href,
})

const toSocialLink = (link: { label: string; href: string; display: boolean }) => ({
  label: link.label,
  href: link.href,
  display: link.display,
})

const toCaptionedImage = (
  image: CaptionedImage,
  media: MediaIdMap,
): { image: number; caption: string } => ({
  image: requireMedia(media, image.src),
  caption: image.caption,
})

const toLogo = (
  logo: LogoContent,
  media: MediaIdMap,
): { image: number; width: number; height: number; alt: string } => ({
  image: requireMedia(media, logo.src),
  width: Math.round(logo.width),
  height: Math.round(logo.height),
  alt: logo.alt,
})

const toPrinciples = (principles: Array<{ index: string; title: string }>) =>
  principles.map(({ index, title }) => ({ index, title }))

const toDetailedPrinciples = (
  principles: Array<{ index: string; title: string; description: string }>,
) =>
  principles.map(({ index, title, description }) => ({
    index,
    title,
    description,
  }))

export function buildSiteSettingPayload(locale: AppLocale, media: MediaIdMap): JsonObject {
  const meta = siteSettings[locale]
  const nav = navigation[locale]
  const footer = footerContent[locale]
  return {
    title: meta.title,
    slogan: meta.slogan,
    description: meta.description,
    keywords: meta.keywords,
    author: meta.author,
    metaImage: requireMedia(media, meta.metaImage),
    metaImageWidth: meta.metaImageWidth,
    metaImageHeight: meta.metaImageHeight,
    navigation: nav.main.map(toLink),
    languageLabel: languageLabel[locale],
    footer: {
      tagline: footer.tagline,
      slogan: footer.slogan,
      findLabel: footer.findLabel,
      copyright: footer.copyright,
      socials: footer.socials.map(toSocialLink),
      privacyLink: toLink(footer.privacyLink),
    },
    socialLinks: socialLinks.map((social) =>
      toSocialLink({ label: social.name, href: social.url, display: social.display }),
    ),
  }
}

export function buildHomePayload(locale: AppLocale, media: MediaIdMap): JsonObject {
  const content = homeContent[locale]
  return {
    metaTitle: content.metaTitle,
    metaDescription: content.metaDescription,
    hero: {
      kicker: content.hero.kicker,
      headline: content.hero.headline,
      description: content.hero.description,
      primaryAction: toLink(content.hero.primaryAction),
      secondaryAction: toLink(content.hero.secondaryAction),
      image: toCaptionedImage(content.hero.image, media),
    },
    mission: {
      kicker: content.mission.kicker,
      headline: content.mission.headline,
      description: content.mission.description,
      mapAlt: content.mission.mapAlt,
      mapCaption: content.mission.mapCaption,
      principles: toPrinciples(content.mission.principles),
    },
    product: {
      kicker: content.product.kicker,
      logo: toLogo(content.product.logo, media),
      description: content.product.description,
      action: toLink(content.product.action),
      image: toCaptionedImage(content.product.image, media),
    },
    journal: {
      kicker: content.journal.kicker,
      heading: content.journal.heading,
      deck: content.journal.deck,
      action: toLink(content.journal.action),
    },
  }
}

export function buildAboutPayload(locale: AppLocale, media: MediaIdMap): JsonObject {
  const content = aboutContent[locale]
  return {
    metaTitle: content.metaTitle,
    metaDescription: content.metaDescription,
    hero: {
      kicker: content.hero.kicker,
      headline: content.hero.headline,
      lead: content.hero.lead,
      body: content.hero.body,
      mapAlt: content.hero.mapAlt,
      mapCaption: content.hero.mapCaption,
    },
    approach: {
      kicker: content.approach.kicker,
      heading: content.approach.heading,
      principles: toDetailedPrinciples(content.approach.principles),
    },
    work: {
      kicker: content.work.kicker,
      title: content.work.title,
      description: content.work.description,
      action: toLink(content.work.action),
      image: toCaptionedImage(content.work.image, media),
    },
  }
}

export function buildProductsPayload(locale: AppLocale, media: MediaIdMap): JsonObject {
  const content = productsContent[locale]
  return {
    metaTitle: content.metaTitle,
    metaDescription: content.metaDescription,
    heading: content.heading,
    backLink: toLink(content.backLink),
    externalLinkHint: content.externalLinkHint,
    products: content.products.map((product) => ({
      anchor: product.anchor,
      category: product.hero.category,
      description: product.hero.description,
      action: toLink(product.hero.action),
      logo: toLogo(product.hero.logo, media),
      imagePosition: product.hero.imagePosition ?? 'center',
      image: toCaptionedImage(product.hero.image, media),
      overviewLabel: product.overview.label,
      overviewHeading: product.overview.heading,
      benefits: toDetailedPrinciples(product.overview.benefits),
      journalLabel: product.journal.label,
      journalTitle: product.journal.title,
      journalAction: toLink(product.journal.action),
    })),
  }
}

export function buildBlogPagePayload(locale: AppLocale): JsonObject {
  const content = blogPageContent[locale]
  return {
    metaTitle: content.metaTitle,
    metaDescription: content.metaDescription,
    masthead: {
      label: content.masthead.label,
      title: content.masthead.title,
      introduction: content.masthead.introduction,
    },
    featured: {
      label: content.featured.label,
      actionLabel: content.featured.actionLabel,
    },
    archive: {
      heading: content.archive.heading,
      postsCountLabel: content.archive.postsCountLabel,
      categoriesLabel: content.archive.categoriesLabel,
      searchLabel: content.archive.searchLabel,
      searchPlaceholder: content.archive.searchPlaceholder,
      empty: content.archive.empty,
      readPostLabel: content.archive.readPostLabel,
    },
    categoryLabels: Object.entries(content.categoryLabels).map(([key, label]) => ({ key, label })),
  }
}

export function buildBlogPostPagePayload(locale: AppLocale): JsonObject {
  const content = blogPostPageContent[locale]
  return {
    breadcrumb: content.breadcrumb,
    publishedLabel: content.publishedLabel,
    authorLabel: content.authorLabel,
    shareLabel: content.shareLabel,
    shareChannels: content.shareChannels.map((label) => ({ label })),
    relatedHeading: content.relatedHeading,
    viewAllLabel: content.viewAllLabel,
    illustrationAlt: content.illustrationAlt,
  }
}

export function buildPrivacyPayload(locale: AppLocale): JsonObject {
  const content = privacyContent[locale]
  return {
    metaTitle: content.metaTitle,
    metaDescription: content.metaDescription,
    hero: {
      kicker: content.hero.kicker,
      headline: content.hero.headline,
      text: content.hero.text,
    },
    markdown: content.markdown,
  }
}

export function localizeArticleTag(
  tag: { name: string; slug: string },
  locale: AppLocale,
): { name: string; slug: string; canonicalName: string } {
  const name =
    locale === 'fr' ? (blogPageContent.fr.categoryLabels[tag.name] ?? tag.name) : tag.name
  return { name, slug: tag.slug, canonicalName: tag.name }
}

export function buildArticlePayload(
  post: BlogPost,
  locale: AppLocale,
  media: MediaIdMap = {},
): JsonObject {
  return {
    title: post.title,
    slug: post.slug,
    excerpt: post.excerpt,
    date: post.date,
    featured: post.featured,
    cover: post.featureImage ? requireMedia(media, post.featureImage) : null,
    content: post.body,
    tags: post.tags.map((tag) => localizeArticleTag(tag, locale)),
    authors: post.authors.map((author) => ({
      authorId: author.id,
      name: author.name,
    })),
  }
}

export async function loadPosts(): Promise<BlogPost[]> {
  const blogDir = path.join(REPO_ROOT, 'content', 'blog')
  const files = (await readdir(blogDir)).filter((file) => file.endsWith('.md')).sort()
  const posts = await Promise.all(
    files.map(async (file) => {
      const slug = file.replace(/\.md$/, '')
      const raw = await readFile(path.join(blogDir, file), 'utf8')
      return parsePost(raw, slug)
    }),
  )
  return posts.sort(
    (a, b) => Date.parse(b.date) - Date.parse(a.date) || a.slug.localeCompare(b.slug),
  )
}

export interface SeedSummary {
  media: { uploaded: number; reused: number; altUpdated: number; total: number }
  singleTypes: {
    created: string[]
    updated: string[]
    skipped: string[]
  }
  articles: {
    enCreated: number
    enUpdated: number
    enSkipped: number
    frCreated: number
    frUpdated: number
    frSkipped: number
    published: number
    total: number
  }
}

export interface SeedOptions {
  baseUrl?: string
  token?: string
  fetchImpl?: FetchImpl
  skipSingleTypes?: boolean
  log?: (line: string) => void
}

interface UploadFile {
  id: number
  name: string
  alternativeText: string | null
}

interface ContentEntry extends JsonObject {
  documentId?: string
  id?: number
  slug?: string
  publishedAt?: string | null
}

async function listUploads(adminFetch: FetchImpl, baseUrl: string): Promise<UploadFile[]> {
  const files: UploadFile[] = []
  let page = 1
  for (;;) {
    const body = await requestJson<{
      results?: UploadFile[]
      pagination?: { pageCount?: number }
    }>(adminFetch, baseUrl, `/upload/files?page=${page}&pageSize=100`)
    const results = body.results ?? []
    files.push(...results)
    const pageCount = body.pagination?.pageCount ?? 1
    if (page >= pageCount) break
    page += 1
  }
  return files
}

async function seedMedia(
  adminFetch: FetchImpl,
  baseUrl: string,
  summary: SeedSummary,
  log: (line: string) => void,
): Promise<MediaIdMap> {
  const existing = await listUploads(adminFetch, baseUrl)
  const byName = new Map<string, UploadFile>()
  for (const file of existing) {
    if (!byName.has(file.name)) byName.set(file.name, file)
  }

  const mediaIds: MediaIdMap = {}
  for (const asset of MEDIA_ASSETS) {
    const filename = path.basename(asset.file)
    const current = byName.get(filename)
    if (current) {
      mediaIds[asset.src] = current.id
      summary.media.reused += 1
      if ((current.alternativeText ?? '') !== asset.alternativeText) {
        await requestJson(adminFetch, baseUrl, `/upload/files/${current.id}`, {
          method: 'PUT',
          body: JSON.stringify({
            fileInfo: { alternativeText: asset.alternativeText },
          }),
        })
        summary.media.altUpdated += 1
        log(`updated alt text for ${filename}`)
      }
      continue
    }

    const absPath = path.join(REPO_ROOT, asset.file)
    const bytes = await readFile(absPath)
    const form = new FormData()
    form.append('files', new File([bytes], filename, { type: asset.mime }), filename)
    const uploaded = await requestJson<UploadFile[]>(adminFetch, baseUrl, '/upload', {
      method: 'POST',
      body: form,
    })
    const file = uploaded[0]
    if (!file?.id) {
      throw new Error(`Upload failed for ${asset.src}`)
    }
    await requestJson(adminFetch, baseUrl, `/upload/files/${file.id}`, {
      method: 'PUT',
      body: JSON.stringify({
        fileInfo: { alternativeText: asset.alternativeText },
      }),
    })
    mediaIds[asset.src] = file.id
    summary.media.uploaded += 1
    log(`uploaded ${filename} (id ${file.id})`)
  }

  summary.media.total = MEDIA_ASSETS.length
  return mediaIds
}

async function getSingleType(
  adminFetch: FetchImpl,
  baseUrl: string,
  uid: string,
  locale: AppLocale,
): Promise<ContentEntry | null> {
  const body = await requestJsonOrNull<{ data?: ContentEntry | null }>(
    adminFetch,
    baseUrl,
    `/content-manager/single-types/${uid}?locale=${locale}`,
  )
  return body?.data ?? null
}

async function seedSingleType(
  adminFetch: FetchImpl,
  baseUrl: string,
  uid: string,
  payloadFor: (locale: AppLocale) => JsonObject,
  summary: SeedSummary,
  log: (line: string) => void,
): Promise<void> {
  // Every single type in this schema has draftAndPublish disabled, so saving
  // makes it live immediately; calling the publish action is unnecessary.
  for (const locale of LOCALES) {
    const key = `${uid.replace('api::', '')}:${locale}`
    const payload = payloadFor(locale)
    const current = await getSingleType(adminFetch, baseUrl, uid, locale)

    if (!current) {
      await requestJson(
        adminFetch,
        baseUrl,
        `/content-manager/single-types/${uid}?locale=${locale}`,
        { method: 'PUT', body: JSON.stringify(payload) },
      )
      summary.singleTypes.created.push(key)
      log(`created ${key}`)
      continue
    }

    if (!matchesContent(payload, current)) {
      await requestJson(
        adminFetch,
        baseUrl,
        `/content-manager/single-types/${uid}?locale=${locale}`,
        { method: 'PUT', body: JSON.stringify(payload) },
      )
      summary.singleTypes.updated.push(key)
      log(`updated ${key}`)
      continue
    }

    summary.singleTypes.skipped.push(key)
  }
}

export type ArticleSyncAction = 'create' | 'update' | 'publish' | 'skip'

/**
 * The Content Manager list returns the latest draft row (which has
 * publishedAt null even when a published version exists), so published status
 * must be looked up separately via status=published.
 */
export function planArticleSync(
  payload: JsonObject,
  draft: JsonObject | null,
  published: JsonObject | null,
): ArticleSyncAction {
  if (!draft) return published ? 'update' : 'create'
  if (!matchesContent(payload, draft)) return 'update'
  if (!published || !matchesContent(payload, published)) return 'publish'
  return 'skip'
}

async function listCollection(
  adminFetch: FetchImpl,
  baseUrl: string,
  uid: string,
  locale: AppLocale,
  status?: 'draft' | 'published',
): Promise<ContentEntry[]> {
  const entries: ContentEntry[] = []
  let page = 1
  for (;;) {
    const statusQuery = status ? `&status=${status}` : ''
    const body = await requestJson<{
      results?: ContentEntry[]
      pagination?: { pageCount?: number }
    }>(
      adminFetch,
      baseUrl,
      `/content-manager/collection-types/${uid}?locale=${locale}${statusQuery}&page=${page}&pageSize=100`,
    )
    entries.push(...(body.results ?? []))
    const pageCount = body.pagination?.pageCount ?? 1
    if (page >= pageCount) break
    page += 1
  }
  return entries
}

function getDocumentId(entry: ContentEntry): string {
  if (typeof entry.documentId === 'string' && entry.documentId) {
    return entry.documentId
  }
  throw new Error('Content Manager entry is missing documentId')
}

function extractCreatedEntry(response: unknown): ContentEntry {
  if (response && typeof response === 'object') {
    if ('documentId' in response) return response as ContentEntry
    if ('data' in response && response.data && typeof response.data === 'object') {
      return response.data as ContentEntry
    }
  }
  throw new Error('Unexpected Content Manager create response')
}

async function publishArticle(
  adminFetch: FetchImpl,
  baseUrl: string,
  documentId: string,
  locale: AppLocale,
): Promise<void> {
  await requestJson(
    adminFetch,
    baseUrl,
    `/content-manager/collection-types/api::article.article/${documentId}/actions/publish?locale=${locale}`,
    { method: 'POST', body: '{}' },
  )
}

function indexBySlug(entries: ContentEntry[]): Map<string, ContentEntry> {
  return new Map(
    entries
      .filter((entry) => typeof entry.slug === 'string')
      .map((entry) => [entry.slug as string, entry]),
  )
}

async function seedArticles(
  adminFetch: FetchImpl,
  baseUrl: string,
  posts: BlogPost[],
  media: MediaIdMap,
  summary: SeedSummary,
  log: (line: string) => void,
): Promise<void> {
  const uid = 'api::article.article'
  const enDrafts = indexBySlug(await listCollection(adminFetch, baseUrl, uid, 'en', 'draft'))
  const enPublished = indexBySlug(await listCollection(adminFetch, baseUrl, uid, 'en', 'published'))
  const frDrafts = indexBySlug(await listCollection(adminFetch, baseUrl, uid, 'fr', 'draft'))
  const frPublished = indexBySlug(await listCollection(adminFetch, baseUrl, uid, 'fr', 'published'))

  summary.articles.total = posts.length

  for (const post of posts) {
    const enPayload = buildArticlePayload(post, 'en', media)
    const frPayload = buildArticlePayload(post, 'fr', media)

    const enDraft = enDrafts.get(post.slug) ?? null
    const enPub = enPublished.get(post.slug) ?? null
    let documentId: string
    const enAction = planArticleSync(enPayload, enDraft, enPub)

    if (enAction === 'create') {
      const created = extractCreatedEntry(
        await requestJson(
          adminFetch,
          baseUrl,
          `/content-manager/collection-types/${uid}?locale=en`,
          { method: 'POST', body: JSON.stringify(enPayload) },
        ),
      )
      documentId = getDocumentId(created)
      await publishArticle(adminFetch, baseUrl, documentId, 'en')
      summary.articles.enCreated += 1
      summary.articles.published += 1
    } else {
      const existing = enDraft ?? enPub
      if (!existing) throw new Error(`Missing EN article entry for ${post.slug}`)
      documentId = getDocumentId(existing)
      if (enAction === 'update') {
        await requestJson(
          adminFetch,
          baseUrl,
          `/content-manager/collection-types/${uid}/${documentId}?locale=en`,
          { method: 'PUT', body: JSON.stringify(enPayload) },
        )
        await publishArticle(adminFetch, baseUrl, documentId, 'en')
        summary.articles.enUpdated += 1
        summary.articles.published += 1
      } else if (enAction === 'publish') {
        await publishArticle(adminFetch, baseUrl, documentId, 'en')
        summary.articles.published += 1
      } else {
        summary.articles.enSkipped += 1
      }
    }

    const frDraft = frDrafts.get(post.slug) ?? null
    const frPub = frPublished.get(post.slug) ?? null
    if (!frDraft && !frPub) {
      await requestJson(
        adminFetch,
        baseUrl,
        `/content-manager/collection-types/${uid}/${documentId}?locale=fr`,
        { method: 'PUT', body: JSON.stringify(frPayload) },
      )
      await publishArticle(adminFetch, baseUrl, documentId, 'fr')
      summary.articles.frCreated += 1
      summary.articles.published += 1
    } else {
      const frExisting = frDraft ?? frPub
      if (!frExisting) throw new Error(`Missing FR article entry for ${post.slug}`)
      const frDocumentId = getDocumentId(frExisting)
      const frAction = planArticleSync(frPayload, frDraft, frPub)
      if (frAction === 'update') {
        await requestJson(
          adminFetch,
          baseUrl,
          `/content-manager/collection-types/${uid}/${frDocumentId}?locale=fr`,
          { method: 'PUT', body: JSON.stringify(frPayload) },
        )
        await publishArticle(adminFetch, baseUrl, frDocumentId, 'fr')
        summary.articles.frUpdated += 1
        summary.articles.published += 1
      } else if (frAction === 'publish') {
        await publishArticle(adminFetch, baseUrl, frDocumentId, 'fr')
        summary.articles.published += 1
      } else {
        summary.articles.frSkipped += 1
      }
    }

    log(`seeded article ${post.slug} (en/fr)`)
  }
}

export function createSeedSummary(): SeedSummary {
  return {
    media: { uploaded: 0, reused: 0, altUpdated: 0, total: 0 },
    singleTypes: { created: [], updated: [], skipped: [] },
    articles: {
      enCreated: 0,
      enUpdated: 0,
      enSkipped: 0,
      frCreated: 0,
      frUpdated: 0,
      frSkipped: 0,
      published: 0,
      total: 0,
    },
  }
}

export async function seedContent({
  baseUrl: rawBaseUrl,
  token,
  fetchImpl = fetch as unknown as FetchImpl,
  skipSingleTypes = false,
  log = () => {},
}: SeedOptions = {}): Promise<SeedSummary> {
  const baseUrl = resolveStrapiUrl(rawBaseUrl)
  const resolvedToken = await resolveStrapiAdminToken(token)
  const adminFetch = createStrapiAdminFetch(fetchImpl, resolvedToken)
  const summary = createSeedSummary()

  await waitForStrapiReady(adminFetch, baseUrl, { intervalMs: 500 })

  const media = await seedMedia(adminFetch, baseUrl, summary, log)

  const singleTypes: Array<[string, (locale: AppLocale) => JsonObject]> = [
    ['api::site-setting.site-setting', (locale) => buildSiteSettingPayload(locale, media)],
    ['api::home.home', (locale) => buildHomePayload(locale, media)],
    ['api::about.about', (locale) => buildAboutPayload(locale, media)],
    ['api::products-page.products-page', (locale) => buildProductsPayload(locale, media)],
    ['api::blog-page.blog-page', (locale) => buildBlogPagePayload(locale)],
    ['api::blog-post-page.blog-post-page', (locale) => buildBlogPostPagePayload(locale)],
    ['api::privacy.privacy', (locale) => buildPrivacyPayload(locale)],
  ]

  if (!skipSingleTypes) {
    for (const [uid, payloadFor] of singleTypes) {
      await seedSingleType(adminFetch, baseUrl, uid, payloadFor, summary, log)
    }
  }

  const posts = await loadPosts()
  await seedArticles(adminFetch, baseUrl, posts, media, summary, log)

  return summary
}

export function formatSeedSummary(summary: SeedSummary): string {
  const lines = [
    `media: ${summary.media.uploaded} uploaded, ${summary.media.reused} reused, ${summary.media.altUpdated} alt updated (${summary.media.total} total)`,
    `single types: ${summary.singleTypes.created.length} created, ${summary.singleTypes.updated.length} updated, ${summary.singleTypes.skipped.length} unchanged`,
    `articles: en ${summary.articles.enCreated} created / ${summary.articles.enUpdated} updated / ${summary.articles.enSkipped} unchanged; fr ${summary.articles.frCreated} created / ${summary.articles.frUpdated} updated / ${summary.articles.frSkipped} unchanged; ${summary.articles.published} published (${summary.articles.total} posts)`,
  ]
  return lines.join('\n')
}

const invokedScript = process.argv[1]?.split(/[\\/]/).pop()
if (invokedScript === 'strapi-seed-content.ts') {
  const skipSingleTypes = process.argv.includes('--skip-single-types')
  seedContent({ skipSingleTypes, log: (line) => console.log(line) })
    .then((summary) => {
      console.log(formatSeedSummary(summary))
    })
    .catch((error: unknown) => {
      console.error(error instanceof Error ? error.message : String(error))
      process.exitCode = 1
    })
}
