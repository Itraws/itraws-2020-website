import { afterEach, beforeEach, describe, expect, test } from 'bun:test'
import {
  StrapiMappingError,
  mapAbout,
  mapArticle,
  mapBlogPage,
  mapBlogPostPage,
  mapHome,
  mapPrivacy,
  mapProducts,
  mapSiteSettings,
  mediaUrl,
} from '../lib/strapi/mappers'
import { visibleSocials } from '../lib/social-links'
import { ARTICLE_FIXTURES, SINGLE_TYPE_FIXTURES } from './fixtures/strapi'
import type {
  StrapiAbout,
  StrapiArticle,
  StrapiBlogPage,
  StrapiBlogPostPage,
  StrapiHome,
  StrapiPrivacy,
  StrapiProductsPage,
  StrapiSiteSetting,
} from '../lib/strapi/types'

const ENV_KEYS = ['STRAPI_URL', 'STRAPI_API_TOKEN'] as const
const BASE_URL = 'https://strapi.example.test'

let savedEnv: Partial<Record<(typeof ENV_KEYS)[number], string | undefined>> = {}

beforeEach(() => {
  savedEnv = {}
  for (const key of ENV_KEYS) {
    savedEnv[key] = process.env[key]
  }
  process.env.STRAPI_URL = BASE_URL
  process.env.STRAPI_API_TOKEN = 'test-read-token'
})

afterEach(() => {
  for (const key of ENV_KEYS) {
    const value = savedEnv[key]
    if (value === undefined) {
      delete process.env[key]
    } else {
      process.env[key] = value
    }
  }
})

function enFixture<T>(uid: string): T {
  return SINGLE_TYPE_FIXTURES[uid]!.en as T
}

describe('mediaUrl', () => {
  test('builds absolute URLs from Strapi /uploads paths', () => {
    expect(mediaUrl('/uploads/og-image.png')).toBe(`${BASE_URL}/uploads/og-image.png`)
    expect(mediaUrl('uploads/og-image.png')).toBe(`${BASE_URL}/uploads/og-image.png`)
  })

  test('keeps absolute URLs unchanged and handles empty values', () => {
    expect(mediaUrl('https://cdn.example.test/image.png')).toBe(
      'https://cdn.example.test/image.png',
    )
    expect(mediaUrl(null)).toBe('')
    expect(mediaUrl(undefined)).toBe('')
  })
})

describe('single type mappers', () => {
  test('mapSiteSettings maps metadata, navigation, footer and social links', () => {
    const raw = enFixture<StrapiSiteSetting>('site-setting')
    const settings = mapSiteSettings(raw)

    expect(settings.meta).toEqual({
      title: 'Itraws',
      slogan: 'Software and business tools for Africa.',
      description:
        'Itraws develops and markets software and business tools that help Africa succeed.',
      keywords: 'software, data, business tools, Africa',
      author: 'Itraws',
      metaImage: `${BASE_URL}/uploads/og-image.png`,
      metaImageWidth: 2039,
      metaImageHeight: 1115,
    })
    expect(settings.navigation.main).toEqual([
      { label: 'About', href: '/about' },
      { label: 'Products & Services', href: '/products' },
      { label: 'Journal', href: '/blog' },
    ])
    expect(settings.languageLabel).toBe('FRANÇAIS')
    expect(settings.footer).toEqual({
      tagline: 'Software and business tools for Africa.',
      slogan: 'Rise Higher.',
      findLabel: 'FIND ITRAWS',
      socials: [
        { label: 'LinkedIn', href: 'https://linkedin.com/company/itraws', display: true },
        { label: 'GitHub', href: 'https://github.com/itraws', display: true },
      ],
      copyright: '© Itraws. All rights reserved.',
      privacyLink: { label: 'Privacy policy ↗', href: '/privacy' },
    })
    expect(settings.socialLinks).toEqual([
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
    expect(visibleSocials(settings.socialLinks).map((social) => social.name)).toEqual([
      'Twitter',
      'Linkedin',
      'Youtube',
      'Github',
    ])
    expect(settings.footer.socials.map((social) => social.label)).toEqual(['LinkedIn', 'GitHub'])
  })

  test('mapSiteSettings keeps hidden site social links flagged as not displayed', () => {
    const settings = mapSiteSettings(enFixture<StrapiSiteSetting>('site-setting'))
    expect(settings.socialLinks.find((social) => social.name === 'Facebook')?.display).toBe(false)
    expect(settings.socialLinks.find((social) => social.name === 'Twitter')?.display).toBe(true)
  })

  test('mapSiteSettings falls back to footer socials when site socialLinks are absent or empty', () => {
    const absent = structuredClone(enFixture<StrapiSiteSetting>('site-setting'))
    delete absent.socialLinks
    const empty = structuredClone(enFixture<StrapiSiteSetting>('site-setting'))
    empty.socialLinks = []

    for (const raw of [absent, empty]) {
      const settings = mapSiteSettings(raw)
      expect(settings.socialLinks).toEqual([
        { name: 'LinkedIn', url: 'https://linkedin.com/company/itraws', display: true },
        { name: 'GitHub', url: 'https://github.com/itraws', display: true },
      ])
    }
  })

  test('preserves hidden footer socials and excludes them from displayed links', () => {
    const raw = structuredClone(enFixture<StrapiSiteSetting>('site-setting'))
    raw.socialLinks = []
    raw.footer!.socials = [
      { label: 'LinkedIn', href: 'https://linkedin.com/company/itraws', display: true },
      { label: 'Facebook', href: 'https://facebook.com/itraws', display: false },
    ]

    const settings = mapSiteSettings(raw)

    expect(settings.footer.socials).toEqual([
      { label: 'LinkedIn', href: 'https://linkedin.com/company/itraws', display: true },
      { label: 'Facebook', href: 'https://facebook.com/itraws', display: false },
    ])
    expect(settings.socialLinks).toEqual([
      { name: 'LinkedIn', url: 'https://linkedin.com/company/itraws', display: true },
      { name: 'Facebook', url: 'https://facebook.com/itraws', display: false },
    ])
    expect(visibleSocials(settings.footer.socials).map((social) => social.label)).toEqual([
      'LinkedIn',
    ])
    expect(visibleSocials(settings.socialLinks).map((social) => social.name)).toEqual(['LinkedIn'])
  })

  test('mapHome maps captioned images, logos and product image dimensions', () => {
    const raw = enFixture<StrapiHome>('home')
    const home = mapHome(raw)

    expect(home.metaTitle).toBe('Itraws - Software and business tools for Africa.')
    expect(home.hero.image).toEqual({
      src: `${BASE_URL}/uploads/mountain-landscape.jpg`,
      alt: 'Mountain landscape at dusk under a calm sky',
      caption: 'THE ROAD AHEAD',
    })
    expect(home.hero.primaryAction).toEqual({ label: 'Explore our work', href: '/about' })
    expect(home.product.logo).toEqual({
      src: `${BASE_URL}/uploads/golooka-logo-light.png`,
      alt: 'GoLooka',
      width: 200,
      height: 48,
    })
    expect(home.product.image).toEqual({
      src: `${BASE_URL}/uploads/golooka-hero-screenshot.png`,
      alt: 'GoLooka job search interface',
      caption: 'JOBS / TALENT / OPPORTUNITY',
      width: 2736,
      height: 1824,
    })
    expect(home.mission.principles.map((principle) => principle.title)).toEqual([
      'Reliable foundations',
      'Local context',
      'Open collaboration',
    ])
  })

  test('mapHome falls back to existing product image dimensions when media lacks them', () => {
    const raw = structuredClone(enFixture<StrapiHome>('home'))
    raw.product!.image!.image!.width = null
    raw.product!.image!.image!.height = null

    const home = mapHome(raw)
    expect(home.product.image.width).toBe(2736)
    expect(home.product.image.height).toBe(1824)
  })

  test('mapAbout maps hero, approach principles and work image', () => {
    const raw = enFixture<StrapiAbout>('about')
    const about = mapAbout(raw)

    expect(about.metaTitle).toBe('About - Itraws')
    expect(about.hero.headline).toBe('Technology built for African businesses.')
    expect(about.approach.principles).toHaveLength(3)
    expect(about.work.image).toEqual({
      src: `${BASE_URL}/uploads/port-infrastructure.jpg`,
      alt: 'Port cranes over a harbour at dusk',
      caption: 'DATA / OPERATIONS / DECISIONS',
    })
  })

  test('mapProducts maps each product showcase with ordered benefits and image positions', () => {
    const raw = enFixture<StrapiProductsPage>('products-page')
    const products = mapProducts(raw)

    expect(products.backLink).toEqual({ label: '←  BACK TO HOME', href: '/' })
    expect(products.products.map((product) => product.anchor)).toEqual(['overview', 'golooka'])
    expect(products.products.map((product) => product.hero.imagePosition)).toEqual([
      'center',
      'top',
    ])
    expect(products.products[0]!.hero.logo).toEqual({
      src: `${BASE_URL}/uploads/victoria-analytica-logo.png`,
      alt: 'Victoria Analytica',
      width: 820,
      height: 400,
    })
    expect(products.products[1]!.hero.action.href).toBe('https://www.golooka.com/')
    expect(products.products[1]!.overview.benefits[0]).toEqual({
      index: '01',
      title: 'For job seekers',
      description: 'Search thousands of jobs across Africa.',
    })
  })

  test('mapBlogPage maps masthead, archive labels and categoryLabels key/label pairs', () => {
    const raw = enFixture<StrapiBlogPage>('blog-page')
    const blog = mapBlogPage(raw)

    expect(blog.masthead.title).toBe('Blog')
    expect(blog.archive.readPostLabel).toBe('Read article')
    expect(blog.categoryLabels.All).toBe('All')
    expect(blog.categoryLabels['Blog post']).toBe('Blog post')
    expect(Object.keys(blog.categoryLabels)).toHaveLength(9)
  })

  test('mapBlogPostPage maps share channels in order', () => {
    const raw = enFixture<StrapiBlogPostPage>('blog-post-page')
    const postPage = mapBlogPostPage(raw)

    expect(postPage.shareChannels).toEqual(['Facebook', 'Twitter', 'LinkedIn'])
    expect(postPage.relatedHeading).toBe('Read more on our blog')
  })

  test('mapPrivacy maps hero copy and markdown', () => {
    const raw = enFixture<StrapiPrivacy>('privacy')
    const privacy = mapPrivacy(raw)

    expect(privacy.hero.kicker).toBe('LEGAL / PRIVACY')
    expect(privacy.markdown).toContain('## Overview')
  })
})

describe('article mapping', () => {
  test('maps Strapi article fields to the domain BlogPost shape', () => {
    const raw = ARTICLE_FIXTURES.en.find(
      (article) => article.slug === 'introducing-victoria-analytica',
    ) as StrapiArticle
    const post = mapArticle(raw)

    expect(post.slug).toBe('introducing-victoria-analytica')
    expect(post.documentId).toBe('introducing-victoria-analytica')
    expect(post.locale).toBe('en')
    expect(post.title).toBe('Introducing Victoria Analytica')
    expect(post.date).toBe('2020-06-10')
    expect(post.featured).toBe(false)
    expect(post.featureImage).toBe(`${BASE_URL}/uploads/port-infrastructure.jpg`)
    expect(post.tags).toEqual([
      { name: 'Publication', slug: 'publication', canonicalName: 'Publication' },
      { name: 'Product', slug: 'product', canonicalName: 'Product' },
    ])
    expect(post.authors).toEqual([{ id: 'carlo-sambea', name: 'Carlo Moleka Sambea' }])
    expect(post.body).toContain('introducing-victoria-analytica')
  })

  test('preserves localized tag names with the English canonicalName', () => {
    const raw = ARTICLE_FIXTURES.fr.find(
      (article) => article.slug === 'designing-resilient-data-pipelines',
    ) as StrapiArticle
    const post = mapArticle(raw)

    expect(post.documentId).toBe('designing-resilient-data-pipelines')
    expect(post.locale).toBe('fr')
    expect(post.title).toBe('FR - Designing resilient data pipelines')
    expect(post.tags).toEqual([
      { name: 'Article', slug: 'blog-post', canonicalName: 'Blog post' },
      { name: 'Ingénierie', slug: 'engineering', canonicalName: 'Engineering' },
    ])
    expect(post.authors).toEqual([{ id: 'amina-diallo', name: 'Amina Diallo' }])
  })

  test('normalizes ISO datetime values to a calendar date', () => {
    const post = mapArticle({
      ...ARTICLE_FIXTURES.en[0]!,
      date: '2020-06-18T10:20:30.000Z',
    })
    expect(post.date).toBe('2020-06-18')
  })

  test('maps missing optional values safely and derives slugs when needed', () => {
    const post = mapArticle({
      slug: 'fallback',
      title: 'Fallback',
      excerpt: 'Excerpt',
      date: '2020-01-01',
      content: 'Body',
      cover: null,
      tags: [{ name: 'Open Source' }],
      authors: [{ name: 'Ada Lovelace' }],
    })
    expect(post.featureImage).toBe('')
    expect(post.documentId).toBe('fallback')
    expect(post.locale).toBe('en')
    expect(post.tags).toEqual([{ name: 'Open Source', slug: 'open-source' }])
    expect(post.authors).toEqual([{ id: 'ada-lovelace', name: 'Ada Lovelace' }])
  })
})

describe('malformed Strapi payloads', () => {
  test('missing required components raise a clear mapping error', () => {
    expect(() => mapHome({})).toThrow(StrapiMappingError)
    expect(() => mapAbout({})).toThrow(StrapiMappingError)
    expect(() => mapPrivacy({})).toThrow(StrapiMappingError)
  })
})
