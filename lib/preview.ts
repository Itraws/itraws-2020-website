import { PREVIEW_TOKEN_TTL_SECONDS, verifyPreviewToken } from './preview-token'

export const PREVIEW_TOKEN_COOKIE = 'itraws_preview_token'
export { PREVIEW_TOKEN_TTL_SECONDS }

export type PreviewLocale = 'en' | 'fr'

export interface PreviewTarget {
  locale: PreviewLocale
  /** Normalized locale-prefixed path, e.g. `/blog/post` or `/fr/blog/post`. */
  path: string
}

const MAX_PATH_LENGTH = 512
const STATIC_ROOT_PATHS: Record<string, true> = {
  '/': true,
  '/about': true,
  '/products': true,
  '/privacy': true,
  '/blog': true,
  '/design-system': true,
}
const BLOG_PREFIX = '/blog/'
const SEGMENT_PATTERN = /^[A-Za-z0-9][A-Za-z0-9._-]*$/

function hasUnsafePathCharacters(value: string): boolean {
  if (value.includes('\\') || value.includes('//')) return true
  if (value.includes('?') || value.includes('#')) return true
  if (value.includes('%')) return true
  for (let index = 0; index < value.length; index += 1) {
    const code = value.charCodeAt(index)
    if (code < 0x20 || code === 0x7f) return true
  }
  return false
}

function isValidSegment(segment: string): boolean {
  return segment !== '.' && segment !== '..' && SEGMENT_PATTERN.test(segment)
}

function isAllowedContentPath(path: string): boolean {
  if (STATIC_ROOT_PATHS[path] === true) return true
  if (!path.startsWith(BLOG_PREFIX)) return false
  const slug = path.slice(BLOG_PREFIX.length)
  return isValidSegment(slug)
}

/**
 * Validates a CMS-supplied preview target. Only safe relative paths on known
 * EN/FR routes are accepted; absolute URLs, protocol-relative paths, encoded
 * traversal, query strings and unknown routes are rejected.
 */
export function validatePreviewTarget(
  rawPath: string | null | undefined,
  rawLocale?: string | null,
): PreviewTarget | null {
  if (typeof rawPath !== 'string') return null
  const value = rawPath.trim()
  if (value.length === 0 || value.length > MAX_PATH_LENGTH) return null
  if (!value.startsWith('/') || value.startsWith('//')) return null
  if (hasUnsafePathCharacters(value)) return null

  const trimmed = value.length > 1 && value.endsWith('/') ? value.slice(0, -1) : value
  if (trimmed !== '/') {
    const segments = trimmed.split('/').slice(1)
    if (segments.length === 0 || segments.some((segment) => !isValidSegment(segment))) {
      return null
    }
  }

  let locale: PreviewLocale | null = null
  if (rawLocale !== null && rawLocale !== undefined && rawLocale !== '') {
    if (rawLocale !== 'en' && rawLocale !== 'fr') return null
    locale = rawLocale
  }

  const rawSegments = trimmed === '/' ? [] : trimmed.split('/').slice(1)
  let explicitLocale: PreviewLocale | null = null
  if (rawSegments[0] === 'en' || rawSegments[0] === 'fr') {
    explicitLocale = rawSegments[0]
    if (locale !== null && locale !== explicitLocale) return null
    locale = explicitLocale
    rawSegments.shift()
  }
  if (locale === null) locale = 'en'

  const normalized = rawSegments.length > 0 ? `/${rawSegments.join('/')}` : '/'
  if (!isAllowedContentPath(normalized)) return null

  const path = locale === 'fr' ? (normalized === '/' ? '/fr' : `/fr${normalized}`) : normalized
  return { locale, path }
}

export interface PreviewCookieOptions {
  httpOnly: true
  sameSite: 'lax' | 'none'
  secure: boolean
  path: '/'
  maxAge: number
}

export function previewCookieOptions(
  secure: boolean,
  production: boolean = process.env.NODE_ENV === 'production',
): PreviewCookieOptions {
  return {
    httpOnly: true,
    sameSite: production ? 'none' : 'lax',
    secure: production || secure,
    path: '/',
    maxAge: PREVIEW_TOKEN_TTL_SECONDS,
  }
}

export type PreviewState =
  | { isPreview: false; expired: false; previewToken: undefined }
  | { isPreview: true; expired: false; previewToken: string }
  | { isPreview: false; expired: true; previewToken: undefined }

export interface PreviewStateInput {
  draftEnabled: boolean
  token?: string | null
  secret?: string
  now?: number
}

/**
 * Resolves draft-mode state for a page render. Draft mode is only honored when
 * the preview cookie carries a valid, unexpired signed token; otherwise the
 * page falls back to published content (and flags the preview as expired).
 */
export function resolvePreviewState(input: PreviewStateInput): PreviewState {
  if (!input.draftEnabled) {
    return { isPreview: false, expired: false, previewToken: undefined }
  }
  const payload = verifyPreviewToken(input.token, {
    secret: input.secret,
    now: input.now,
  })
  if (!payload) {
    return { isPreview: false, expired: true, previewToken: undefined }
  }
  return { isPreview: true, expired: false, previewToken: input.token as string }
}
