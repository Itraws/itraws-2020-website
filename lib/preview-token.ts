import { createHash, createHmac, timingSafeEqual } from 'node:crypto'

export const PREVIEW_TOKEN_TTL_SECONDS = 15 * 60

const TOKEN_VERSION = 1
const MAX_CLOCK_SKEW_SECONDS = 60

export interface PreviewTokenPayload {
  v: 1
  iat: number
  exp: number
}

export interface PreviewTokenOptions {
  secret?: string
  now?: number
  ttlSeconds?: number
}

function resolveSecret(secret?: string): string | null {
  const value = (secret ?? process.env.PREVIEW_SECRET ?? '').trim()
  return value.length > 0 ? value : null
}

function sign(encodedPayload: string, secret: string): Buffer {
  return createHmac('sha256', secret).update(encodedPayload).digest()
}

export function constantTimeEqual(a: string, b: string): boolean {
  const aDigest = createHash('sha256').update(a, 'utf8').digest()
  const bDigest = createHash('sha256').update(b, 'utf8').digest()
  return timingSafeEqual(aDigest, bDigest)
}

/** Constant-time comparison for configured secrets (missing values never match). */
export function secretsMatch(
  provided: string | null | undefined,
  expected: string | null | undefined,
): boolean {
  if (!provided || !expected) return false
  return constantTimeEqual(provided, expected)
}

export function createPreviewToken(options: PreviewTokenOptions = {}): string | null {
  const secret = resolveSecret(options.secret)
  if (!secret) return null

  const nowSeconds = Math.floor((options.now ?? Date.now()) / 1000)
  const ttlSeconds = options.ttlSeconds ?? PREVIEW_TOKEN_TTL_SECONDS
  if (!Number.isFinite(ttlSeconds) || ttlSeconds <= 0) return null

  const payload: PreviewTokenPayload = {
    v: TOKEN_VERSION,
    iat: nowSeconds,
    exp: nowSeconds + Math.floor(ttlSeconds),
  }
  const encoded = Buffer.from(JSON.stringify(payload), 'utf8').toString('base64url')
  const signature = sign(encoded, secret).toString('base64url')
  return `${encoded}.${signature}`
}

export function verifyPreviewToken(
  token: string | null | undefined,
  options: Pick<PreviewTokenOptions, 'secret' | 'now'> = {},
): PreviewTokenPayload | null {
  const secret = resolveSecret(options.secret)
  if (!secret || typeof token !== 'string' || token.length === 0) return null

  const parts = token.split('.')
  if (parts.length !== 2) return null
  const [encoded, encodedSignature] = parts
  if (!encoded || !encodedSignature) return null

  const expected = sign(encoded, secret)
  let provided: Buffer
  try {
    provided = Buffer.from(encodedSignature, 'base64url')
  } catch {
    return null
  }
  if (provided.length !== expected.length || !timingSafeEqual(provided, expected)) {
    return null
  }

  let parsed: unknown
  try {
    parsed = JSON.parse(Buffer.from(encoded, 'base64url').toString('utf8'))
  } catch {
    return null
  }
  if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) return null

  const payload = parsed as Partial<PreviewTokenPayload>
  if (payload.v !== TOKEN_VERSION) return null
  if (typeof payload.iat !== 'number' || !Number.isInteger(payload.iat)) return null
  if (typeof payload.exp !== 'number' || !Number.isInteger(payload.exp)) return null
  if (payload.exp <= payload.iat) return null

  const nowSeconds = Math.floor((options.now ?? Date.now()) / 1000)
  if (payload.exp <= nowSeconds) return null
  if (payload.iat > nowSeconds + MAX_CLOCK_SKEW_SECONDS) return null

  return { v: TOKEN_VERSION, iat: payload.iat, exp: payload.exp }
}

/** True only for a valid, unexpired preview token signed with PREVIEW_SECRET. */
export function isValidPreviewToken(token: string | null | undefined, now?: number): boolean {
  return verifyPreviewToken(token, { now }) !== null
}
