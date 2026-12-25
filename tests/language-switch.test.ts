import { describe, expect, test } from 'bun:test'
import {
  articleSlugFromPath,
  blogArticleSlug,
  languageSwitchPath,
  matchingInitialAlternates,
  resolveArticleAlternates,
} from '../lib/language-switch'

describe('language switcher', () => {
  test('preserves pathname for non-article routes', () => {
    expect(languageSwitchPath('/', 'fr', undefined)).toBe('/')
    expect(languageSwitchPath('/about', 'fr', undefined)).toBe('/about')
    expect(languageSwitchPath('/blog', 'fr', {})).toBe('/blog')
    expect(languageSwitchPath('/products#golooka', 'fr', undefined)).toBe('/products#golooka')
  })

  test('switches an article to the counterpart slug in the target locale', () => {
    expect(blogArticleSlug('/blog/en-slug')).toBe('en-slug')
    expect(languageSwitchPath('/blog/en-slug', 'fr', { en: 'en-slug', fr: 'fr-slug' })).toBe(
      '/blog/fr-slug',
    )
    expect(languageSwitchPath('/blog/fr-slug', 'en', { en: 'en-slug', fr: 'fr-slug' })).toBe(
      '/blog/en-slug',
    )
  })

  test('falls back to the localized blog index when no counterpart exists', () => {
    expect(languageSwitchPath('/blog/en-only', 'fr', { en: 'en-only' })).toBe('/blog')
    expect(languageSwitchPath('/blog/en-only', 'fr', undefined)).toBe('/blog')
  })

  test('decodes encoded article slugs', () => {
    expect(blogArticleSlug('/blog/slug%20with%20space')).toBe('slug with space')
  })
})

describe('server-side article alternates', () => {
  test('produces the counterpart href from the requested localized article path', async () => {
    const enSeed = await resolveArticleAlternates('/blog/en-slug', 'en', async () => ({
      en: 'en-slug',
      fr: 'fr-slug',
    }))
    expect(enSeed).toEqual({
      locale: 'en',
      slug: 'en-slug',
      alternates: { en: 'en-slug', fr: 'fr-slug' },
    })
    expect(
      languageSwitchPath('/blog/en-slug', 'fr', matchingInitialAlternates(enSeed, 'en', 'en-slug')),
    ).toBe('/blog/fr-slug')

    const frSeed = await resolveArticleAlternates('/fr/blog/fr-slug', 'fr', async () => ({
      fr: 'fr-slug',
      en: 'en-slug',
    }))
    expect(frSeed?.slug).toBe('fr-slug')
    expect(
      languageSwitchPath('/blog/fr-slug', 'en', matchingInitialAlternates(frSeed, 'fr', 'fr-slug')),
    ).toBe('/blog/en-slug')
  })

  test('falls back to the localized blog index only when no counterpart exists', async () => {
    const seed = await resolveArticleAlternates('/blog/en-only', 'en', async () => ({
      en: 'en-only',
    }))

    expect(
      languageSwitchPath('/blog/en-only', 'fr', matchingInitialAlternates(seed, 'en', 'en-only')),
    ).toBe('/blog')
  })

  test('leaves non-article routes unresolved and preserves their path', async () => {
    let calls = 0
    const loadAlternates = async () => {
      calls += 1
      return {}
    }

    expect(await resolveArticleAlternates('/about', 'en', loadAlternates)).toBeUndefined()
    expect(await resolveArticleAlternates('/fr/blog', 'fr', loadAlternates)).toBeUndefined()
    expect(articleSlugFromPath('/fr/blog/fr-slug')).toBe('fr-slug')
    expect(languageSwitchPath('/about', 'fr', undefined)).toBe('/about')
    expect(calls).toBe(0)
  })

  test('only seeds initial data for the matching server locale and article slug', async () => {
    const seed = await resolveArticleAlternates('/blog/en-slug', 'en', async () => ({
      en: 'en-slug',
      fr: 'fr-slug',
    }))

    expect(matchingInitialAlternates(seed, 'en', 'en-slug')).toEqual({
      en: 'en-slug',
      fr: 'fr-slug',
    })
    expect(matchingInitialAlternates(seed, 'en', 'other-slug')).toBeUndefined()
    expect(matchingInitialAlternates(seed, 'fr', 'en-slug')).toBeUndefined()
    expect(matchingInitialAlternates(seed, 'en', null)).toBeUndefined()
  })
})
