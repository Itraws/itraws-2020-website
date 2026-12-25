import { describe, expect, test } from 'bun:test'
import { parsePost } from '../lib/posts'

// Runtime article loading lives in lib/strapi; parsePost stays covered because
// the Phase 1 seed script uses it to migrate content/blog/*.md into Strapi.
describe('front-matter validation', () => {
  const withFrontMatter = (frontMatter: string) => `---\n${frontMatter}\n---\n\nBody text.\n`

  const base = "title: 'A title'\nexcerpt: 'An excerpt'\ndate: '2020-06-18'"

  test('normalizes string and object tags and authors', () => {
    const raw = withFrontMatter(
      `${base}\nfeatured: true\nfeature_image: '/image.png'\ntags:\n  - News\n  - name: 'Open source'\n    slug: 'open-source'\nauthors:\n  - Ada Lovelace\n  - id: carlo\n    name: Carlo Moleka Sambea`,
    )
    const post = parsePost(raw, 'test-post')

    expect(post.slug).toBe('test-post')
    expect(post.featured).toBe(true)
    expect(post.featureImage).toBe('/image.png')
    expect(post.tags).toEqual([
      { name: 'News', slug: 'news' },
      { name: 'Open source', slug: 'open-source' },
    ])
    expect(post.authors).toEqual([
      { id: 'ada-lovelace', name: 'Ada Lovelace' },
      { id: 'carlo', name: 'Carlo Moleka Sambea' },
    ])
    expect(post.body).toBe('Body text.')
  })

  test('derives tag slugs and author ids when omitted', () => {
    const raw = withFrontMatter(
      `${base}\ntags:\n  - name: 'Open source'\nauthors:\n  - name: Ada Lovelace`,
    )
    const post = parsePost(raw, 'test-post')
    expect(post.tags).toEqual([{ name: 'Open source', slug: 'open-source' }])
    expect(post.authors).toEqual([{ id: 'ada-lovelace', name: 'Ada Lovelace' }])
  })

  test('defaults optional fields', () => {
    const post = parsePost(withFrontMatter(base), 'test-post')
    expect(post.featured).toBe(false)
    expect(post.featureImage).toBe('')
    expect(post.tags).toEqual([])
    expect(post.authors).toEqual([])
  })

  test.each([
    ['missing title', "excerpt: 'E'\ndate: '2020-06-18'"],
    ['missing excerpt', "title: 'T'\ndate: '2020-06-18'"],
    ['missing date', "title: 'T'\nexcerpt: 'E'"],
    ['invalid date', "title: 'T'\nexcerpt: 'E'\ndate: 'not-a-date'"],
    ['invalid title type', "title: 123\nexcerpt: 'E'\ndate: '2020-06-18'"],
    ['invalid featured', `${base}\nfeatured: 'yes'`],
    ['non-array tags', `${base}\ntags: News`],
    ['tag missing name', `${base}\ntags:\n  - slug: news`],
    ['author missing name', `${base}\nauthors:\n  - id: someone`],
  ])('rejects %s', (_label, frontMatter) => {
    expect(() => parsePost(withFrontMatter(frontMatter), 'bad-post')).toThrow()
  })
})
