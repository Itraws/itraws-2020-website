import { afterEach, beforeEach, describe, expect, test } from 'bun:test'
import { handleRevalidateRequest } from '../app/api/revalidate/route'

const SECRET = 'revalidate-webhook-secret'

let savedSecret: string | undefined

beforeEach(() => {
  savedSecret = process.env.REVALIDATE_SECRET
  process.env.REVALIDATE_SECRET = SECRET
})

afterEach(() => {
  if (savedSecret === undefined) {
    delete process.env.REVALIDATE_SECRET
  } else {
    process.env.REVALIDATE_SECRET = savedSecret
  }
})

function createDeps(secret?: string) {
  const tags: Array<{ tag: string; profile: unknown }> = []
  return {
    tags,
    deps: {
      secret,
      revalidateTag: (tag: string, profile: { expire: number }) => tags.push({ tag, profile }),
    },
  }
}

function makeRequest(
  options: {
    query?: string
    headers?: Record<string, string>
    body?: unknown
    method?: string
    rawBody?: string
  } = {},
): Request {
  const method = options.method ?? 'POST'
  const headers = new Headers(options.headers)
  let body: string | undefined
  if (options.body !== undefined) {
    body = JSON.stringify(options.body)
    headers.set('content-type', 'application/json')
  } else if (options.rawBody !== undefined) {
    body = options.rawBody
    headers.set('content-type', 'application/json')
  }
  return new Request(`https://www.itraws.com/api/revalidate${options.query ?? ''}`, {
    method,
    headers,
    body,
  })
}

describe('POST /api/revalidate', () => {
  test('returns 503 when REVALIDATE_SECRET is not configured', async () => {
    const recorder = createDeps('')
    const response = await handleRevalidateRequest(makeRequest(), recorder.deps)
    expect(response.status).toBe(503)
    expect(recorder.tags).toHaveLength(0)
  })

  test('rejects anonymous and wrongly authenticated requests with 401', async () => {
    const requests = [
      makeRequest(),
      makeRequest({ headers: { 'x-webhook-secret': 'wrong-secret' } }),
      makeRequest({ query: '?secret=wrong-secret' }),
      makeRequest({ query: '?secret=' }),
    ]
    for (const request of requests) {
      const recorder = createDeps(SECRET)
      const response = await handleRevalidateRequest(request, recorder.deps)
      expect(response.status).toBe(401)
      expect(recorder.tags).toHaveLength(0)
    }
  })

  test('revalidates the strapi tag for header-authenticated webhooks and returns 200', async () => {
    const recorder = createDeps(SECRET)
    const response = await handleRevalidateRequest(
      makeRequest({
        headers: { 'x-webhook-secret': SECRET },
        body: { event: 'entry.publish', model: 'article', entry: { slug: 'hello' } },
      }),
      recorder.deps,
    )
    expect(response.status).toBe(200)
    expect(await response.json()).toEqual({
      revalidated: true,
      tag: 'strapi',
    })
    expect(recorder.tags).toEqual([{ tag: 'strapi', profile: { expire: 0 } }])
    expect(response.headers.get('cache-control')).toContain('no-store')
  })

  test('accepts the secret via query string for Strapi webhook URLs', async () => {
    const recorder = createDeps(SECRET)
    const response = await handleRevalidateRequest(
      makeRequest({ query: `?secret=${SECRET}`, body: { event: 'entry.unpublish' } }),
      recorder.deps,
    )
    expect(response.status).toBe(200)
    expect(recorder.tags).toEqual([{ tag: 'strapi', profile: { expire: 0 } }])
  })

  test('ignores any request body and still revalidates the tag', async () => {
    const recorder = createDeps(SECRET)
    const response = await handleRevalidateRequest(
      makeRequest({
        headers: { 'x-webhook-secret': SECRET },
        rawBody: '{not json',
      }),
      recorder.deps,
    )
    expect(response.status).toBe(200)
    expect(recorder.tags).toEqual([{ tag: 'strapi', profile: { expire: 0 } }])
  })
})
