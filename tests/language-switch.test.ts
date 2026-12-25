import { describe, expect, test } from 'bun:test'
import { blogArticleSlug, languageSwitchPath } from '../lib/language-switch'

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
