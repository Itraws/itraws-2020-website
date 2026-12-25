import { describe, expect, test } from 'bun:test'
import { buildSitemapEntries } from '../lib/sitemap'
import { ARTICLE_FIXTURES } from './fixtures/strapi'

const posts = ARTICLE_FIXTURES.en.map((article) => ({
  slug: article.slug as string,
  date: article.date as string,
}))

describe('sitemap builder', () => {
  test('includes EN and FR static routes', () => {
    const urls = new Set(buildSitemapEntries(posts).map((entry) => entry.url))

    expect(urls.has('https://www.itraws.com/')).toBe(true)
    expect(urls.has('https://www.itraws.com/fr')).toBe(true)

    for (const path of ['/about', '/privacy', '/products', '/blog']) {
      expect(urls.has(`https://www.itraws.com${path}`)).toBe(true)
      expect(urls.has(`https://www.itraws.com/fr${path}`)).toBe(true)
    }
  })

  test('includes every CMS article in both locales with its date', () => {
    const entries = buildSitemapEntries(posts)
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

  test('emits one entry per localized route', () => {
    const entries = buildSitemapEntries(posts)
    expect(entries).toHaveLength((5 + posts.length) * 2)
    expect(new Set(entries.map((entry) => entry.url)).size).toBe(entries.length)
  })

  test('excludes the temporary design-system showcase route', () => {
    const urls = buildSitemapEntries(posts).map((entry) => entry.url)
    expect(urls.some((url) => url.includes('/design-system'))).toBe(false)
  })
})
