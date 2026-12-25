import { describe, expect, test } from 'bun:test'
import { buildSitemap } from '../app/sitemap'
import { getAllPosts } from '../lib/posts'

describe('sitemap', () => {
  test('includes EN and FR static routes', () => {
    const urls = new Set(buildSitemap().map((entry) => entry.url))

    expect(urls.has('https://www.itraws.com/')).toBe(true)
    expect(urls.has('https://www.itraws.com/fr')).toBe(true)

    for (const path of ['/about', '/privacy', '/products', '/blog']) {
      expect(urls.has(`https://www.itraws.com${path}`)).toBe(true)
      expect(urls.has(`https://www.itraws.com/fr${path}`)).toBe(true)
    }
  })

  test('includes every blog post in both locales', () => {
    const urls = new Set(buildSitemap().map((entry) => entry.url))
    const posts = getAllPosts()

    expect(posts).toHaveLength(8)
    for (const post of posts) {
      expect(urls.has(`https://www.itraws.com/blog/${post.slug}`)).toBe(true)
      expect(urls.has(`https://www.itraws.com/fr/blog/${post.slug}`)).toBe(true)
    }
  })

  test('emits one entry per localized route', () => {
    const entries = buildSitemap()
    const posts = getAllPosts()
    expect(entries).toHaveLength((5 + posts.length) * 2)
    expect(new Set(entries.map((entry) => entry.url)).size).toBe(entries.length)
  })

  test('excludes the temporary design-system showcase route', () => {
    const urls = buildSitemap().map((entry) => entry.url)
    expect(urls.some((url) => url.includes('/design-system'))).toBe(false)
  })
})
