import { describe, expect, test } from 'bun:test'
import {
  filterPosts,
  getAllPosts,
  getBlogCategories,
  getFeaturedPost,
  getLatestPosts,
  getPostBySlug,
  getPosts,
  getRelatedPosts,
  parsePost,
} from '../lib/posts'
import { blogPageContent } from '../content/pages/blog'

describe('blog content loaders', () => {
  test('loads all 8 posts with unique slugs', () => {
    const posts = getAllPosts()
    expect(posts).toHaveLength(8)
    expect(new Set(posts.map((post) => post.slug)).size).toBe(8)
    for (const post of posts) {
      expect(post.slug.length).toBeGreaterThan(0)
      expect(post.title.length).toBeGreaterThan(0)
      expect(post.excerpt.length).toBeGreaterThan(0)
      expect(post.body.length).toBeGreaterThan(0)
    }
  })

  test('sorts posts by date descending', () => {
    const dates = getAllPosts().map((post) => Date.parse(post.date))
    const sorted = [...dates].sort((a, b) => b - a)
    expect(dates).toEqual(sorted)
    expect(getAllPosts()[0]?.slug).toBe('building-infrastructural-technology-for-africa')
  })

  test('selects the featured post', () => {
    const featured = getFeaturedPost()
    expect(featured?.slug).toBe('building-infrastructural-technology-for-africa')
    expect(featured?.featured).toBe(true)
  })

  test('returns latest posts with a limit', () => {
    expect(getLatestPosts(3)).toHaveLength(3)
    expect(getLatestPosts(3).map((post) => post.slug)).toEqual(
      getAllPosts()
        .slice(0, 3)
        .map((post) => post.slug),
    )
    expect(getLatestPosts(0)).toHaveLength(0)
  })

  test('finds posts by slug and returns null for unknown slugs', () => {
    expect(getPostBySlug('open-source-at-itraws')?.title).toBe('Open source at Itraws')
    expect(getPostBySlug('does-not-exist')).toBeNull()
  })

  test('derives archive categories from first tags in the design order', () => {
    expect(getBlogCategories()).toEqual([
      'All',
      'Podcast',
      'Blog post',
      'Publication',
      'News',
      'Open source',
    ])
  })

  test('filters posts by first tag category', () => {
    expect(filterPosts({ category: 'News' }).map((post) => post.slug)).toEqual([
      'golooka-discovery-for-local-commerce',
    ])
    expect(filterPosts({ category: 'Podcast' }).map((post) => post.slug)).toEqual([
      'podcast-the-climb-to-the-summit',
    ])
    expect(filterPosts({ category: 'open source' }).map((post) => post.slug)).toEqual([
      'open-source-at-itraws',
      'why-we-write-in-the-open',
    ])
    expect(filterPosts({ category: 'All' })).toHaveLength(8)
    expect(filterPosts({ category: 'all' })).toHaveLength(8)
    expect(filterPosts({ category: 'Blog post' }).map((post) => post.slug)).toEqual([
      'building-infrastructural-technology-for-africa',
      'designing-resilient-data-pipelines',
      'remote-work-from-the-mountain',
    ])
  })

  test('matches categories by the first tag only', () => {
    // "News" is the second tag on the building post, not its first.
    expect(
      filterPosts({ category: 'News' }).some(
        (post) => post.slug === 'building-infrastructural-technology-for-africa',
      ),
    ).toBe(false)
  })

  test('searches title and excerpt case-insensitively', () => {
    expect(filterPosts({ search: 'PIPELINE' }).map((post) => post.slug)).toEqual([
      'designing-resilient-data-pipelines',
    ])
    expect(filterPosts({ search: 'discovery' }).map((post) => post.slug)).toEqual([
      'golooka-discovery-for-local-commerce',
    ])
    expect(filterPosts({ search: 'zzzz-no-match' })).toHaveLength(0)
  })

  test('searches tag names and slugs case-insensitively', () => {
    expect(filterPosts({ search: 'engineering' }).map((post) => post.slug)).toEqual([
      'open-source-at-itraws',
      'designing-resilient-data-pipelines',
    ])
    expect(filterPosts({ search: 'culture' }).map((post) => post.slug)).toEqual([
      'podcast-the-climb-to-the-summit',
      'why-we-write-in-the-open',
      'remote-work-from-the-mountain',
    ])
    expect(filterPosts({ search: 'product' }).map((post) => post.slug)).toEqual([
      'introducing-victoria-analytica',
      'golooka-discovery-for-local-commerce',
    ])
  })

  test('searches localized tag labels alongside canonical tag names', () => {
    const tagLabels = blogPageContent.fr.categoryLabels

    expect(filterPosts({ search: 'Ingénierie', tagLabels }).map((post) => post.slug)).toEqual([
      'open-source-at-itraws',
      'designing-resilient-data-pipelines',
    ])
    expect(filterPosts({ search: 'Produit', tagLabels }).map((post) => post.slug)).toEqual([
      'introducing-victoria-analytica',
      'golooka-discovery-for-local-commerce',
    ])
    expect(filterPosts({ search: 'Actualités', tagLabels }).map((post) => post.slug)).toEqual([
      'building-infrastructural-technology-for-africa',
      'golooka-discovery-for-local-commerce',
    ])
    expect(
      filterPosts({ search: 'Ingénierie', category: 'Open source', tagLabels }).map(
        (post) => post.slug,
      ),
    ).toEqual(['open-source-at-itraws'])
    expect(filterPosts({ search: 'engineering', tagLabels }).map((post) => post.slug)).toEqual([
      'open-source-at-itraws',
      'designing-resilient-data-pipelines',
    ])
  })

  test('searches canonical tag names with English labels unchanged', () => {
    const tagLabels = blogPageContent.en.categoryLabels
    expect(filterPosts({ search: 'Engineering', tagLabels }).map((post) => post.slug)).toEqual([
      'open-source-at-itraws',
      'designing-resilient-data-pipelines',
    ])
    expect(filterPosts({ search: 'Produit', tagLabels })).toHaveLength(0)
  })

  test('combines search and category filters', () => {
    expect(
      filterPosts({ search: 'open', category: 'Open source' }).map((post) => post.slug),
    ).toEqual(['open-source-at-itraws', 'why-we-write-in-the-open'])
    expect(filterPosts({ search: 'pipeline', category: 'News' })).toHaveLength(0)
    expect(
      filterPosts({ search: 'engineering', category: 'Open source' }).map((post) => post.slug),
    ).toEqual(['open-source-at-itraws'])
  })

  test('paginates posts with a default of 6 per page', () => {
    const first = getPosts()
    expect(first.posts).toHaveLength(6)
    expect(first.meta).toEqual({
      page: 1,
      pages: 2,
      total: 8,
      next: 2,
      prev: null,
    })

    const second = getPosts(2)
    expect(second.posts).toHaveLength(2)
    expect(second.meta).toEqual({
      page: 2,
      pages: 2,
      total: 8,
      next: null,
      prev: 1,
    })

    expect(getPosts(99).meta.page).toBe(2)
    expect(getPosts(-3).meta.page).toBe(1)

    const custom = getPosts(1, 4)
    expect(custom.posts).toHaveLength(4)
    expect(custom.meta.pages).toBe(2)
  })

  test('returns related posts excluding the current post', () => {
    const related = getRelatedPosts('open-source-at-itraws', 3)
    expect(related).toHaveLength(3)
    expect(related.some((post) => post.slug === 'open-source-at-itraws')).toBe(false)
    expect(related[0]?.slug).toBe('why-we-write-in-the-open')
    expect(getRelatedPosts('open-source-at-itraws', 0)).toHaveLength(0)
    expect(getRelatedPosts('unknown-slug', 2)).toHaveLength(2)
  })
})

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
