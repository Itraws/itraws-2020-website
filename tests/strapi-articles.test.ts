import { afterEach, beforeEach, describe, expect, test } from 'bun:test'
import type { BlogPostSummary, Locale } from '../content/types'
import { filterPostsList } from '../lib/post-filter'
import {
  getBlogCategories,
  getFeaturedPost,
  getRelatedPosts,
  sortPosts,
  toPostSummary,
} from '../lib/strapi/articles'
import { mapArticle } from '../lib/strapi/mappers'
import { ARTICLE_FIXTURES, CATEGORY_LABELS_EN, CATEGORY_LABELS_FR } from './fixtures/strapi'

const ENV_KEYS = ['STRAPI_URL', 'STRAPI_API_TOKEN'] as const

let savedEnv: Partial<Record<(typeof ENV_KEYS)[number], string | undefined>> = {}

beforeEach(() => {
  savedEnv = {}
  for (const key of ENV_KEYS) {
    savedEnv[key] = process.env[key]
  }
  process.env.STRAPI_URL = 'https://strapi.example.test'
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

function summariesFor(locale: Locale): BlogPostSummary[] {
  return sortPosts(ARTICLE_FIXTURES[locale].map((article) => mapArticle(article, locale))).map(
    toPostSummary,
  )
}

function slugs(posts: BlogPostSummary[]): string[] {
  return posts.map((post) => post.slug)
}

describe('Strapi article summaries', () => {
  test('maps and sorts all 8 articles by date descending', () => {
    const posts = summariesFor('en')
    expect(posts).toHaveLength(8)
    expect(new Set(slugs(posts)).size).toBe(8)
    expect(slugs(posts)[0]).toBe('building-infrastructural-technology-for-africa')
    const dates = posts.map((post) => Date.parse(post.date))
    expect(dates).toEqual([...dates].sort((a, b) => b - a))
  })

  test('toPostSummary strips the markdown body but keeps documentId and locale', () => {
    const post = mapArticle(ARTICLE_FIXTURES.en[0]!)
    const summary = toPostSummary(post)
    expect('body' in summary).toBe(false)
    expect(summary.slug).toBe(post.slug)
    expect(summary.documentId).toBe(post.documentId)
    expect(summary.locale).toBe('en')
  })

  test('selects the most recent featured article or null', () => {
    const posts = summariesFor('en')
    expect(getFeaturedPost(posts)?.slug).toBe('building-infrastructural-technology-for-africa')

    const olderFeatured: BlogPostSummary = {
      ...posts[0]!,
      slug: 'older-featured',
      date: '2019-01-01',
      featured: true,
    }
    const newerUnfeatured: BlogPostSummary = {
      ...posts[1]!,
      slug: 'newer-unfeatured',
      date: '2021-01-01',
      featured: false,
    }
    expect(getFeaturedPost([olderFeatured, newerUnfeatured])?.slug).toBe('older-featured')
    expect(getFeaturedPost(posts.map((post) => ({ ...post, featured: false })))).toBeNull()
  })

  test('derives archive categories in the design order for EN and FR', () => {
    const expected = ['All', 'Podcast', 'Blog post', 'Publication', 'News', 'Open source']
    expect(getBlogCategories(summariesFor('en'))).toEqual(expected)
    expect(getBlogCategories(summariesFor('fr'))).toEqual(expected)
  })
})

describe('blog filtering with Strapi-shaped localized tags', () => {
  test('filters by first tag category only', () => {
    const en = summariesFor('en')
    expect(slugs(filterPostsList(en, { category: 'News' }))).toEqual([
      'golooka-discovery-for-local-commerce',
    ])
    expect(slugs(filterPostsList(en, { category: 'Podcast' }))).toEqual([
      'podcast-the-climb-to-the-summit',
    ])
    expect(slugs(filterPostsList(en, { category: 'open source' }))).toEqual([
      'open-source-at-itraws',
      'why-we-write-in-the-open',
    ])
    expect(filterPostsList(en, { category: 'All' })).toHaveLength(8)
    expect(filterPostsList(en, { category: 'all' })).toHaveLength(8)
    expect(slugs(filterPostsList(en, { category: 'Blog post' }))).toEqual([
      'building-infrastructural-technology-for-africa',
      'designing-resilient-data-pipelines',
      'remote-work-from-the-mountain',
    ])
  })

  test('searches title, excerpt and English tag names/slugs case-insensitively', () => {
    const en = summariesFor('en')
    expect(slugs(filterPostsList(en, { search: 'PIPELINE' }))).toEqual([
      'designing-resilient-data-pipelines',
    ])
    expect(slugs(filterPostsList(en, { search: 'discovery' }))).toEqual([
      'golooka-discovery-for-local-commerce',
    ])
    expect(filterPostsList(en, { search: 'zzzz-no-match' })).toHaveLength(0)
    expect(slugs(filterPostsList(en, { search: 'engineering' }))).toEqual([
      'open-source-at-itraws',
      'designing-resilient-data-pipelines',
    ])
    expect(slugs(filterPostsList(en, { search: 'culture' }))).toEqual([
      'podcast-the-climb-to-the-summit',
      'why-we-write-in-the-open',
      'remote-work-from-the-mountain',
    ])
    expect(slugs(filterPostsList(en, { search: 'product' }))).toEqual([
      'introducing-victoria-analytica',
      'golooka-discovery-for-local-commerce',
    ])
  })

  test('French search matches localized tag labels and English canonical names', () => {
    const fr = summariesFor('fr')

    expect(
      slugs(filterPostsList(fr, { search: 'Ingénierie', tagLabels: CATEGORY_LABELS_FR })),
    ).toEqual(['open-source-at-itraws', 'designing-resilient-data-pipelines'])
    expect(
      slugs(filterPostsList(fr, { search: 'Produit', tagLabels: CATEGORY_LABELS_FR })),
    ).toEqual(['introducing-victoria-analytica', 'golooka-discovery-for-local-commerce'])
    expect(
      slugs(filterPostsList(fr, { search: 'Actualités', tagLabels: CATEGORY_LABELS_FR })),
    ).toEqual([
      'building-infrastructural-technology-for-africa',
      'golooka-discovery-for-local-commerce',
    ])
    expect(
      slugs(filterPostsList(fr, { search: 'engineering', tagLabels: CATEGORY_LABELS_FR })),
    ).toEqual(['open-source-at-itraws', 'designing-resilient-data-pipelines'])
    expect(
      slugs(
        filterPostsList(fr, {
          search: 'Ingénierie',
          category: 'Open source',
          tagLabels: CATEGORY_LABELS_FR,
        }),
      ),
    ).toEqual(['open-source-at-itraws'])
  })

  test('French category filtering matches canonical category keys', () => {
    const fr = summariesFor('fr')
    expect(slugs(filterPostsList(fr, { category: 'Blog post' }))).toEqual([
      'building-infrastructural-technology-for-africa',
      'designing-resilient-data-pipelines',
      'remote-work-from-the-mountain',
    ])
    expect(slugs(filterPostsList(fr, { category: 'News' }))).toEqual([
      'golooka-discovery-for-local-commerce',
    ])
    expect(slugs(filterPostsList(fr, { category: 'open source' }))).toEqual([
      'open-source-at-itraws',
      'why-we-write-in-the-open',
    ])
  })

  test('English search keeps English labels unchanged and does not match French-only labels', () => {
    const en = summariesFor('en')
    expect(
      slugs(filterPostsList(en, { search: 'Engineering', tagLabels: CATEGORY_LABELS_EN })),
    ).toEqual(['open-source-at-itraws', 'designing-resilient-data-pipelines'])
    expect(filterPostsList(en, { search: 'Produit', tagLabels: CATEGORY_LABELS_EN })).toHaveLength(
      0,
    )
  })

  test('combines search and category filters', () => {
    const en = summariesFor('en')
    expect(slugs(filterPostsList(en, { search: 'open', category: 'Open source' }))).toEqual([
      'open-source-at-itraws',
      'why-we-write-in-the-open',
    ])
    expect(filterPostsList(en, { search: 'pipeline', category: 'News' })).toHaveLength(0)
    expect(slugs(filterPostsList(en, { search: 'engineering', category: 'Open source' }))).toEqual([
      'open-source-at-itraws',
    ])
  })
})

describe('prototype-safe CMS lookups', () => {
  const basePost: BlogPostSummary = {
    slug: 'proto-post',
    documentId: 'proto-post',
    locale: 'en',
    title: 'Proto post',
    excerpt: 'Excerpt',
    date: '2020-01-01',
    featured: false,
    featureImage: '',
    tags: [{ name: 'constructor', slug: 'constructor', canonicalName: 'toString' }],
    authors: [],
  }

  test('treats inherited prototype names in tag labels as unknown', () => {
    expect(filterPostsList([basePost], { search: 'missing', tagLabels: {} })).toEqual([])
    expect(filterPostsList([basePost], { category: 'missing', tagLabels: {} })).toEqual([])
    expect(
      filterPostsList([basePost], { search: 'custom', tagLabels: { constructor: 'Custom' } }),
    ).toEqual([basePost])
  })

  test('does not treat inherited prototype names as format tag slugs', () => {
    for (const formatSlug of ['constructor', '__proto__', 'toString']) {
      const makePost = (slug: string, tagSlug: string, date: string): BlogPostSummary => ({
        slug,
        documentId: slug,
        locale: 'en',
        title: slug,
        excerpt: '',
        date,
        featured: false,
        featureImage: '',
        tags: [{ name: tagSlug, slug: tagSlug }],
        authors: [],
      })
      const current = makePost('current', formatSlug, '2020-01-03')
      const olderMatching = makePost('matching', formatSlug, '2020-01-01')
      const newerOther = makePost('other', 'engineering', '2020-01-02')

      expect(slugs(getRelatedPosts([current, olderMatching, newerOther], 'current', 2))).toEqual([
        'matching',
        'other',
      ])
    }
  })
})

describe('related posts', () => {
  test('featured story suggests the next most recent posts', () => {
    const en = summariesFor('en')
    const related = getRelatedPosts(en, 'building-infrastructural-technology-for-africa', 2)
    expect(slugs(related)).toEqual(['introducing-victoria-analytica', 'open-source-at-itraws'])
  })

  test('excludes the current post and respects limits and unknown slugs', () => {
    const en = summariesFor('en')
    const related = getRelatedPosts(en, 'open-source-at-itraws', 3)
    expect(related).toHaveLength(3)
    expect(slugs(related)).not.toContain('open-source-at-itraws')
    expect(related[0]?.slug).toBe('why-we-write-in-the-open')
    expect(getRelatedPosts(en, 'open-source-at-itraws', 0)).toHaveLength(0)
    expect(slugs(getRelatedPosts(en, 'unknown-slug', 2))).toEqual([
      'building-infrastructural-technology-for-africa',
      'introducing-victoria-analytica',
    ])
  })

  test('uses tag slugs so FR posts get the same related ordering', () => {
    const fr = summariesFor('fr')
    expect(slugs(getRelatedPosts(fr, 'building-infrastructural-technology-for-africa', 2))).toEqual(
      ['introducing-victoria-analytica', 'open-source-at-itraws'],
    )
  })
})
