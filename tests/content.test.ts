import { describe, expect, test } from 'bun:test'
import { aboutContent } from '../content/pages/about'
import { blogPageContent, blogPostPageContent } from '../content/pages/blog'
import { homeContent } from '../content/pages/home'
import { privacyContent } from '../content/pages/privacy'
import { productsContent } from '../content/pages/products'
import { footerContent, languageLabel, navigation } from '../content/site'
import { getAllPosts, getBlogCategories, getRelatedPosts } from '../lib/posts'

type Shape = string | Shape[] | { [key: string]: Shape }

function shapeOf(value: unknown): Shape {
  if (typeof value === 'string') return 'string'
  if (Array.isArray(value)) {
    return value.length === 0 ? [] : [shapeOf(value[0])]
  }
  if (value && typeof value === 'object') {
    const entries = Object.entries(value as Record<string, unknown>)
    return Object.fromEntries(entries.map(([key, entry]) => [key, shapeOf(entry)]))
  }
  return 'string'
}

function collectStrings(value: unknown, path = ''): Array<[string, string]> {
  if (typeof value === 'string') return [[path, value]]
  if (Array.isArray(value)) {
    return value.flatMap((entry, index) => collectStrings(entry, `${path}[${index}]`))
  }
  if (value && typeof value === 'object') {
    return Object.entries(value as Record<string, unknown>).flatMap(([key, entry]) =>
      collectStrings(entry, path ? `${path}.${key}` : key),
    )
  }
  return []
}

const localizedModules = {
  aboutContent,
  blogPageContent,
  blogPostPageContent,
  footerContent,
  homeContent,
  languageLabel,
  navigation,
  privacyContent,
  productsContent,
} as const

describe('localized page content', () => {
  test('English and French exports share the same shape and non-empty copy', () => {
    for (const [name, module] of Object.entries(localizedModules)) {
      expect({ name, shape: shapeOf(module.en) }).toEqual({
        name,
        shape: shapeOf(module.fr),
      })

      for (const [locale, strings] of [
        ['en', collectStrings(module.en)],
        ['fr', collectStrings(module.fr)],
      ] as const) {
        expect(strings.length, `${name}.${locale}`).toBeGreaterThan(0)
        for (const [path, value] of strings) {
          expect(value.trim().length, `${name}.${locale}.${path}`).toBeGreaterThan(0)
        }
      }
    }
  })

  test('French category labels cover every archive category', () => {
    const labels = blogPageContent.fr.categoryLabels
    for (const category of getBlogCategories()) {
      expect(labels[category]?.trim().length ?? 0, category).toBeGreaterThan(0)
    }
    expect(labels.All).not.toBe('All')
  })

  test('privacy markdown uses level-2 section headings without skipping levels', () => {
    for (const locale of ['en', 'fr'] as const) {
      const levels = [...privacyContent[locale].markdown.matchAll(/^(#{1,6}) /gm)].map(
        (match) => match[1]!.length,
      )
      expect(levels.length).toBeGreaterThan(0)
      expect(levels[0]).toBe(2)
      for (let index = 1; index < levels.length; index += 1) {
        expect(levels[index]! - levels[index - 1]!).toBeLessThanOrEqual(1)
      }
    }
  })

  test('French category labels cover every tag on every post', () => {
    const labels = blogPageContent.fr.categoryLabels
    const tags = new Set(getAllPosts().flatMap((post) => post.tags.map((tag) => tag.name)))
    for (const tag of tags) {
      expect(labels[tag]?.trim().length ?? 0, tag).toBeGreaterThan(0)
    }
    expect(labels.Engineering).toBe('Ingénierie')
    expect(labels.Product).toBe('Produit')
  })
})

describe('related posts for the journal', () => {
  test('featured story suggests the next most recent posts', () => {
    const related = getRelatedPosts('building-infrastructural-technology-for-africa', 2)
    expect(related.map((post) => post.slug)).toEqual([
      'introducing-victoria-analytica',
      'open-source-at-itraws',
    ])
  })
})
