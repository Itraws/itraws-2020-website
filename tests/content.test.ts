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

describe('site navigation', () => {
  test('labels the products page as Products & Services in both locales', () => {
    expect(navigation.en.main).toContainEqual({
      label: 'Products & Services',
      href: '/products',
    })
    expect(navigation.fr.main).toContainEqual({
      label: 'Produits et services',
      href: '/products',
    })
  })
})

describe('products page content', () => {
  test('presents both Itraws products with distinct anchors and destinations', () => {
    for (const locale of ['en', 'fr'] as const) {
      const { products } = productsContent[locale]
      expect(products.map((product) => product.hero.logo.alt)).toEqual([
        'Victoria Analytica',
        'GoLooka',
      ])
      expect(products.map((product) => product.hero.logo.src)).toEqual([
        '/images/products/victoria-analytica-logo.png',
        '/images/products/golooka-logo.svg',
      ])
      expect(products.map((product) => product.anchor)).toEqual(['overview', 'golooka'])
      expect(new Set(products.map((product) => product.anchor)).size).toBe(products.length)

      const [victoria, goLooka] = products
      expect(victoria!.hero.action.href).toBe('#overview')
      expect(goLooka!.hero.action.href).toBe('https://www.golooka.com/')
      expect(goLooka!.journal.action.href).toBe('/blog/golooka-discovery-for-local-commerce')
      for (const product of products) {
        expect(product.hero.logo.width).toBeGreaterThan(0)
        expect(product.hero.logo.height).toBeGreaterThan(0)
        expect('title' in product.hero).toBe(false)
      }
    }
  })

  test('product entries match in shape and shared links across locales', () => {
    const en = productsContent.en.products
    const fr = productsContent.fr.products
    expect(en).toHaveLength(fr.length)

    for (let index = 0; index < en.length; index += 1) {
      expect(shapeOf(fr[index])).toEqual(shapeOf(en[index]))
      expect(fr[index]!.anchor).toBe(en[index]!.anchor)
      expect(fr[index]!.hero.logo).toEqual(en[index]!.hero.logo)
      expect(fr[index]!.hero.action.href).toBe(en[index]!.hero.action.href)
      expect(fr[index]!.journal.action.href).toBe(en[index]!.journal.action.href)
    }
  })
})

describe('home featured product', () => {
  test('features GoLooka with its light logo and links to its showcase', () => {
    for (const locale of ['en', 'fr'] as const) {
      const { product } = homeContent[locale]
      expect(product.logo).toEqual({
        src: '/images/products/golooka-logo-light.svg',
        alt: 'GoLooka',
        width: 200,
        height: 48.052,
      })
      expect(product.action.href).toBe('/products#golooka')
      expect(product.image).toMatchObject({
        src: '/images/products/golooka-hero-screenshot.png',
        width: 2736,
        height: 1824,
      })
      expect(JSON.stringify(product)).not.toContain('Victoria Analytica')
      expect(JSON.stringify(product)).not.toContain('port-infrastructure')
    }

    expect(homeContent.en.product.kicker).toBe('02 / FEATURED PRODUCT')
    expect(homeContent.en.product.action.label).toBe('Meet GoLooka')
    expect(homeContent.en.product.image.caption).toBe('JOBS / TALENT / OPPORTUNITY')
    expect(homeContent.fr.product.kicker).toBe('02 / PRODUIT PHARE')
    expect(homeContent.fr.product.action.label).toBe('Découvrir GoLooka')
    expect(homeContent.fr.product.image.caption).toBe('EMPLOIS / TALENTS / OPPORTUNITÉ')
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
