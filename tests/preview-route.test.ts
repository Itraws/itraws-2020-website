import { afterEach, beforeEach, describe, expect, test } from 'bun:test'
import { handlePreviewRequest, type PreviewRouteDeps } from '../app/api/preview/route'
import {
  PREVIEW_TOKEN_COOKIE,
  PREVIEW_TOKEN_TTL_SECONDS,
  type PreviewCookieOptions,
} from '../lib/preview'
import { verifyPreviewToken } from '../lib/preview-token'

const SECRET = 'route-preview-secret'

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

interface Recorder {
  deps: PreviewRouteDeps
  cookies: Array<{ name: string; value: string; options: PreviewCookieOptions }>
  deleted: string[]
  draft: { isEnabled: boolean; enabled: number; disabled: number }
}

function createDeps(overrides: Partial<PreviewRouteDeps> = {}): Recorder {
  const cookies: Recorder['cookies'] = []
  const deleted: string[] = []
  const draftState = {
    isEnabled: false,
    enabled: 0,
    disabled: 0,
    enable() {
      this.isEnabled = true
      this.enabled += 1
    },
    disable() {
      this.isEnabled = false
      this.disabled += 1
    },
  }
  const deps: PreviewRouteDeps = {
    draft: draftState,
    setCookie: (name, value, options) => cookies.push({ name, value, options }),
    deleteCookie: (name) => deleted.push(name),
    secret: SECRET,
    now: () => 1_700_000_000_000,
    secure: true,
    production: false,
    ...overrides,
  }
  return { deps, cookies, deleted, draft: draftState }
}

function makeRequest(query: string, protocol = 'https:'): Request {
  return new Request(`${protocol}//www.itraws.com/api/preview?${query}`)
}

describe('GET /api/preview', () => {
  test('returns 503 when PREVIEW_SECRET is not configured', async () => {
    const recorder = createDeps({ secret: '' })
    const response = await handlePreviewRequest(makeRequest('secret=x&url=/'), recorder.deps)
    expect(response.status).toBe(503)
    expect(recorder.draft.enabled).toBe(0)
    expect(response.headers.get('cache-control')).toContain('no-store')
  })

  test('rejects a missing or wrong secret with 401 and never enables draft mode', async () => {
    for (const query of ['url=/', 'secret=wrong&url=/', 'secret=route-preview-secret-x&url=/']) {
      const recorder = createDeps()
      const response = await handlePreviewRequest(makeRequest(query), recorder.deps)
      expect(response.status).toBe(401)
      expect(recorder.draft.enabled).toBe(0)
      expect(recorder.cookies).toHaveLength(0)
      expect(response.headers.get('x-robots-tag')).toContain('noindex')
    }
  })

  test('enables draft mode, sets a signed cookie and redirects with no-store/noindex headers', async () => {
    const recorder = createDeps()
    const response = await handlePreviewRequest(
      makeRequest('secret=route-preview-secret&url=/blog/hello-world&status=draft'),
      recorder.deps,
    )

    expect(response.status).toBe(307)
    expect(response.headers.get('location')).toBe('/blog/hello-world')
    expect(response.headers.get('cache-control')).toContain('no-store')
    expect(response.headers.get('x-robots-tag')).toContain('noindex')
    expect(recorder.draft.enabled).toBe(1)
    expect(recorder.draft.isEnabled).toBe(true)
    expect(recorder.cookies).toHaveLength(1)
    const cookie = recorder.cookies[0]!
    expect(cookie.name).toBe(PREVIEW_TOKEN_COOKIE)
    expect(cookie.options).toEqual({
      httpOnly: true,
      sameSite: 'lax',
      secure: true,
      path: '/',
      maxAge: PREVIEW_TOKEN_TTL_SECONDS,
    })
    const payload = verifyPreviewToken(cookie.value, {
      secret: SECRET,
      now: 1_700_000_000_000,
    })
    expect(payload?.exp).toBeTruthy()
  })

  test('defaults to draft mode and normalizes FR preview targets', async () => {
    const recorder = createDeps()
    const response = await handlePreviewRequest(
      makeRequest('secret=route-preview-secret&url=/about&locale=fr'),
      recorder.deps,
    )
    expect(response.status).toBe(307)
    expect(response.headers.get('location')).toBe('/fr/about')
    expect(recorder.draft.enabled).toBe(1)
  })

  test('disables draft mode and clears the preview cookie for status=published', async () => {
    const recorder = createDeps()
    const response = await handlePreviewRequest(
      makeRequest('secret=route-preview-secret&url=/&status=published'),
      recorder.deps,
    )
    expect(response.status).toBe(307)
    expect(response.headers.get('location')).toBe('/')
    expect(recorder.draft.disabled).toBe(1)
    expect(recorder.draft.enabled).toBe(0)
    expect(recorder.cookies).toHaveLength(0)
    expect(recorder.deleted).toEqual([PREVIEW_TOKEN_COOKIE])
  })

  test('rejects invalid status and unsafe paths with 400', async () => {
    const invalidQueries = [
      'url=/&status=archived',
      'url=https://evil.example/',
      'url=//evil.example/',
      'url=/blog/../admin',
      'url=/blog/%2e%2e/admin',
      'url=/api/preview',
      'url=/blog/post?x=1',
      'url=/fr/about&locale=en',
      'url=',
      'status=draft',
    ]
    for (const query of invalidQueries) {
      const recorder = createDeps()
      const response = await handlePreviewRequest(
        makeRequest(`secret=route-preview-secret&${query}`),
        recorder.deps,
      )
      expect(response.status).toBe(400)
      expect(recorder.draft.enabled).toBe(0)
      expect(recorder.cookies).toHaveLength(0)
    }
  })

  test('uses SameSite=None and Secure in production so cross-site preview iframes send the cookie', async () => {
    const recorder = createDeps({ production: true })
    const response = await handlePreviewRequest(
      makeRequest('secret=route-preview-secret&url=/blog/hello-world'),
      recorder.deps,
    )
    expect(response.status).toBe(307)
    expect(recorder.cookies[0]!.options).toEqual({
      httpOnly: true,
      sameSite: 'none',
      secure: true,
      path: '/',
      maxAge: PREVIEW_TOKEN_TTL_SECONDS,
    })
  })

  test('marks the preview cookie secure only for https requests', async () => {
    const recorder = createDeps({ secure: undefined })
    await handlePreviewRequest(
      makeRequest('secret=route-preview-secret&url=/', 'http:'),
      recorder.deps,
    )
    expect(recorder.cookies[0]!.options.secure).toBe(false)
  })
})
