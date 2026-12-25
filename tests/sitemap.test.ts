import { describe, expect, test } from 'bun:test'
import { buildSitemapEntries } from '../lib/sitemap'
import { ARTICLE_FIXTURES } from './fixtures/strapi'

const posts = ARTICLE_FIXTURES.en.map((article) => ({
  slug: article.slug as string,
  date: article.date as string,
}))

const postsByLocale = { en: posts, fr: posts }

describe('sitemap builder', () => {
  test('includes EN and FR static routes', () => {
    const urls = new Set(buildSitemapEntries(postsByLocale).map((entry) => entry.url))

    expect(urls.has('https://www.itraws.com/')).toBe(true)
    expect(urls.has('https://www.itraws.com/fr')).toBe(true)

    for (const path of ['/about', '/privacy', '/products', '/blog']) {
      expect(urls.has(`https://www.itraws.com${path}`)).toBe(true)
      expect(urls.has(`https://www.itraws.com/fr${path}`)).toBe(true)
    }
  })

  test('includes each locale article under that locale with its date', () => {
    const entries = buildSitemapEntries(postsByLocale)
    const urls = new Set(entries.map((entry) => entry.url))

    expect(posts).toHaveLength(8)
    for (const post of posts) {
      const enUrl = `https://www.itraws.com/blog/${post.slug}`
      const frUrl = `https://www.itraws.com/fr/blog/${post.slug}`
      expect(urls.has(enUrl)).toBe(true)
      expect(urls.has(frUrl)).toBe(true)
      expect(entries.find((entry) => entry.url === enUrl)?.lastModified).toBe(post.date)
      expect(entries.find((entry) => entry.url === frUrl)?.lastModified).toBe(post.date)
    }
  })

  test('emits only URLs that exist for each locale', () => {
    const entries = buildSitemapEntries({
      en: [{ slug: 'en-only', date: '2020-01-02' }],
      fr: [{ slug: 'fr-seulement', date: '2020-01-03' }],
    })
    const urls = new Set(entries.map((entry) => entry.url))

    expect(urls.has('https://www.itraws.com/blog/en-only')).toBe(true)
    expect(urls.has('https://www.itraws.com/fr/blog/fr-seulement')).toBe(true)
    expect(urls.has('https://www.itraws.com/fr/blog/en-only')).toBe(false)
    expect(urls.has('https://www.itraws.com/blog/fr-seulement')).toBe(false)
  })

  test('emits differing localized slugs at their own locale URLs', () => {
    const entries = buildSitemapEntries({
      en: [{ slug: 'shared-en', date: '2020-02-01' }],
      fr: [{ slug: 'partage-fr', date: '2020-02-02' }],
    })
    const urls = new Set(entries.map((entry) => entry.url))

    expect(urls.has('https://www.itraws.com/blog/shared-en')).toBe(true)
    expect(urls.has('https://www.itraws.com/fr/blog/partage-fr')).toBe(true)
    expect(urls.has('https://www.itraws.com/fr/blog/shared-en')).toBe(false)
    expect(urls.has('https://www.itraws.com/blog/partage-fr')).toBe(false)
  })

  test('emits one entry per localized route', () => {
    const entries = buildSitemapEntries(postsByLocale)
    expect(entries).toHaveLength((5 + posts.length) * 2)
    expect(new Set(entries.map((entry) => entry.url)).size).toBe(entries.length)
  })

  test('excludes the temporary design-system showcase route', () => {
    const urls = buildSitemapEntries(postsByLocale).map((entry) => entry.url)
    expect(urls.some((url) => url.includes('/design-system'))).toBe(false)
  })
})
