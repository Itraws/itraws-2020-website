import { afterEach, beforeEach, describe, expect, test } from 'bun:test'
import {
  PREVIEW_TOKEN_TTL_SECONDS,
  constantTimeEqual,
  createPreviewToken,
  isValidPreviewToken,
  secretsMatch,
  verifyPreviewToken,
} from '../lib/preview-token'

const SECRET = 'preview-secret-for-tests'
const NOW = 1_700_000_000_000

let savedSecret: string | undefined

beforeEach(() => {
  savedSecret = process.env.PREVIEW_SECRET
  process.env.PREVIEW_SECRET = SECRET
})

afterEach(() => {
  if (savedSecret === undefined) {
    delete process.env.PREVIEW_SECRET
  } else {
    process.env.PREVIEW_SECRET = savedSecret
  }
})

describe('preview token signing', () => {
  test('signs and verifies a short-lived HMAC-SHA256 token', () => {
    const token = createPreviewToken({ now: NOW })
    expect(token).toBeTruthy()
    expect(token!.split('.')).toHaveLength(2)

    const payload = verifyPreviewToken(token, { now: NOW + 1000 })
    expect(payload).toEqual({
      v: 1,
      iat: Math.floor(NOW / 1000),
      exp: Math.floor(NOW / 1000) + PREVIEW_TOKEN_TTL_SECONDS,
    })
  })

  test('rejects an expired token', () => {
    const token = createPreviewToken({ now: NOW, ttlSeconds: 15 })
    expect(verifyPreviewToken(token, { now: NOW + 15_000 })).toBeNull()
    expect(verifyPreviewToken(token, { now: NOW + 16_000 })).toBeNull()
    expect(verifyPreviewToken(token, { now: NOW + 14_000 })).not.toBeNull()
  })

  test('rejects a token signed with a different secret or tampered payload', () => {
    const token = createPreviewToken({ now: NOW })!
    expect(verifyPreviewToken(token, { secret: 'other-secret', now: NOW })).toBeNull()

    const [encoded, signature] = token.split('.')
    const tamperedPayload = Buffer.from('{"v":1,"iat":1,"exp":9999999999}').toString('base64url')
    expect(verifyPreviewToken(`${tamperedPayload}.${signature}`, { now: NOW })).toBeNull()
    expect(verifyPreviewToken(`${encoded}.${signature.slice(0, -2)}AA`, { now: NOW })).toBeNull()
  })

  test('rejects malformed tokens and non-string inputs', () => {
    expect(verifyPreviewToken(undefined, { now: NOW })).toBeNull()
    expect(verifyPreviewToken('', { now: NOW })).toBeNull()
    expect(verifyPreviewToken('only-one-part', { now: NOW })).toBeNull()
    expect(verifyPreviewToken('a.b.c', { now: NOW })).toBeNull()
    expect(verifyPreviewToken('not-base64.not-base64', { now: NOW })).toBeNull()
  })

  test('fails closed when PREVIEW_SECRET is missing', () => {
    delete process.env.PREVIEW_SECRET
    expect(createPreviewToken({ now: NOW })).toBeNull()
    expect(isValidPreviewToken('anything')).toBe(false)
  })

  test('isValidPreviewToken only accepts valid tokens', () => {
    const token = createPreviewToken({ now: NOW })!
    expect(isValidPreviewToken(token, NOW + 1000)).toBe(true)
    expect(isValidPreviewToken(token, NOW + PREVIEW_TOKEN_TTL_SECONDS * 1000 + 1000)).toBe(false)
    expect(isValidPreviewToken(`${token}x`, NOW)).toBe(false)
    expect(isValidPreviewToken(undefined, NOW)).toBe(false)
  })

  test('secret comparisons are constant-time and reject missing or different values', () => {
    expect(secretsMatch('same-secret', 'same-secret')).toBe(true)
    expect(secretsMatch('different-secret', 'same-secret')).toBe(false)
    expect(secretsMatch('short', 'a-much-longer-secret-value')).toBe(false)
    expect(secretsMatch('', 'same-secret')).toBe(false)
    expect(secretsMatch(null, 'same-secret')).toBe(false)
    expect(secretsMatch('same-secret', '')).toBe(false)
    expect(secretsMatch('same-secret', undefined)).toBe(false)
    expect(constantTimeEqual('abc', 'abc')).toBe(true)
    expect(constantTimeEqual('abc', 'abd')).toBe(false)
  })
})
