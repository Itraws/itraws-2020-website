import { describe, expect, test } from 'bun:test'
import {
  PREVIEW_TOKEN_COOKIE,
  PREVIEW_TOKEN_TTL_SECONDS,
  previewCookieOptions,
  resolvePreviewState,
  validatePreviewTarget,
} from '../lib/preview'
import { createPreviewToken } from '../lib/preview-token'

const SECRET = 'preview-path-secret'
const NOW = 1_700_000_000_000

describe('preview target validation', () => {
  test('accepts known EN and FR content paths', () => {
    expect(validatePreviewTarget('/')).toEqual({ locale: 'en', path: '/' })
    expect(validatePreviewTarget('/about')).toEqual({ locale: 'en', path: '/about' })
    expect(validatePreviewTarget('/products')).toEqual({ locale: 'en', path: '/products' })
    expect(validatePreviewTarget('/privacy')).toEqual({ locale: 'en', path: '/privacy' })
    expect(validatePreviewTarget('/blog')).toEqual({ locale: 'en', path: '/blog' })
    expect(validatePreviewTarget('/blog/hello-world')).toEqual({
      locale: 'en',
      path: '/blog/hello-world',
    })
    expect(validatePreviewTarget('/fr')).toEqual({ locale: 'fr', path: '/fr' })
    expect(validatePreviewTarget('/fr/blog/hello-world')).toEqual({
      locale: 'fr',
      path: '/fr/blog/hello-world',
    })
    expect(validatePreviewTarget('/en/blog/hello-world')).toEqual({
      locale: 'en',
      path: '/blog/hello-world',
    })
    expect(validatePreviewTarget('/about/')).toEqual({ locale: 'en', path: '/about' })
  })

  test('applies an explicit locale and rejects conflicting prefixes', () => {
    expect(validatePreviewTarget('/about', 'fr')).toEqual({
      locale: 'fr',
      path: '/fr/about',
    })
    expect(validatePreviewTarget('/', 'fr')).toEqual({ locale: 'fr', path: '/fr' })
    expect(validatePreviewTarget('/fr/about', 'fr')).toEqual({
      locale: 'fr',
      path: '/fr/about',
    })
    expect(validatePreviewTarget('/fr/about', 'en')).toBeNull()
    expect(validatePreviewTarget('/about', 'de')).toBeNull()
  })

  test('rejects traversal, absolute URLs, query strings and unknown routes', () => {
    const invalid = [
      '',
      'about',
      '//evil.example/blog',
      'https://evil.example/blog',
      'http://evil.example',
      '/blog/../admin',
      '/blog/%2e%2e/admin',
      '/blog/..%2fadmin',
      '/blog/%2e%2e%2fadmin',
      '/\\evil',
      '//',
      '/blog//post',
      '/blog/post?x=1',
      '/blog/post#frag',
      '/api/preview',
      '/admin',
      '/blog/..',
      '/blog/.',
      '/blog/a/b',
      '/blog/\u0000',
      '/blog/\npost',
      '/unknown',
      null,
      undefined,
    ]
    for (const value of invalid) {
      expect(validatePreviewTarget(value as string | null | undefined)).toBeNull()
    }
  })
})

describe('preview cookie options', () => {
  test('uses SameSite=None and Secure in production for cross-site preview iframes', () => {
    expect(previewCookieOptions(true, true)).toEqual({
      httpOnly: true,
      sameSite: 'none',
      secure: true,
      path: '/',
      maxAge: PREVIEW_TOKEN_TTL_SECONDS,
    })
  })

  test('keeps SameSite=Lax and follows the request scheme outside production', () => {
    expect(PREVIEW_TOKEN_COOKIE).toBe('itraws_preview_token')
    expect(previewCookieOptions(true, false)).toEqual({
      httpOnly: true,
      sameSite: 'lax',
      secure: true,
      path: '/',
      maxAge: PREVIEW_TOKEN_TTL_SECONDS,
    })
    expect(previewCookieOptions(false, false)).toEqual({
      httpOnly: true,
      sameSite: 'lax',
      secure: false,
      path: '/',
      maxAge: PREVIEW_TOKEN_TTL_SECONDS,
    })
  })
})

describe('preview state resolution', () => {
  test('returns off when draft mode is disabled', () => {
    expect(resolvePreviewState({ draftEnabled: false, token: 'x', secret: SECRET })).toEqual({
      isPreview: false,
      expired: false,
      previewToken: undefined,
    })
  })

  test('returns active only for a valid unexpired signed token', () => {
    const token = createPreviewToken({ secret: SECRET, now: NOW })!
    expect(
      resolvePreviewState({ draftEnabled: true, token, secret: SECRET, now: NOW + 1000 }),
    ).toEqual({ isPreview: true, expired: false, previewToken: token })
  })

  test('flags expired, missing, invalid and wrong-secret tokens as expired without a token', () => {
    const valid = createPreviewToken({ secret: SECRET, now: NOW })!
    const expired = createPreviewToken({ secret: SECRET, now: NOW, ttlSeconds: 5 })!
    const cases = [
      { draftEnabled: true, token: undefined, secret: SECRET, now: NOW },
      { draftEnabled: true, token: 'garbage', secret: SECRET, now: NOW },
      { draftEnabled: true, token: `${valid}x`, secret: SECRET, now: NOW },
      { draftEnabled: true, token: valid, secret: 'wrong-secret', now: NOW },
      { draftEnabled: true, token: expired, secret: SECRET, now: NOW + 10_000 },
      { draftEnabled: true, token: valid, secret: '', now: NOW },
    ]
    for (const input of cases) {
      expect(resolvePreviewState(input)).toEqual({
        isPreview: false,
        expired: true,
        previewToken: undefined,
      })
    }
  })
})
