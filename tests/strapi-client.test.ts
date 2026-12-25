import { afterEach, beforeEach, describe, expect, test } from 'bun:test'
import { StrapiError, getArticleBySlug, getArticles, getSingle } from '../lib/strapi/client'
import { StrapiConfigError } from '../lib/strapi/config'
import { HOME_POPULATE, buildPopulateParams } from '../lib/strapi/populate'

const ENV_KEYS = ['STRAPI_URL', 'STRAPI_API_TOKEN'] as const
const BASE_URL = 'https://strapi.example.test'
const TOKEN = 'test-read-token'

let savedEnv: Partial<Record<(typeof ENV_KEYS)[number], string | undefined>> = {}

beforeEach(() => {
  savedEnv = {}
  for (const key of ENV_KEYS) {
    savedEnv[key] = process.env[key]
  }
  process.env.STRAPI_URL = `${BASE_URL}/`
  process.env.STRAPI_API_TOKEN = TOKEN
})

afterEach(() => {
  for (const key of ENV_KEYS) {
    const value = savedEnv[key]
    if (value === undefined) {
      delete process.env[key]
    } else {
      process.env[key] = value
    }
  }
})

function createCaptureFetch(body: unknown, status = 200) {
  const calls: Array<{ url: URL; init?: RequestInit & { next?: unknown } }> = []
  const fetchImpl = async (input: string | URL | Request, init?: RequestInit) => {
    const url = input instanceof Request ? new URL(input.url) : new URL(String(input))
    calls.push({ url, init: init as RequestInit & { next?: unknown } })
    return new Response(JSON.stringify(body), {
      status,
      headers: { 'content-type': 'application/json' },
    })
  }
  return { calls, fetchImpl: fetchImpl as unknown as typeof fetch }
}

describe('Strapi REST client', () => {
  test('getSingle builds the localized populated request with bearer auth and cache tags', async () => {
    const { calls, fetchImpl } = createCaptureFetch({ data: { title: 'Home' }, meta: {} })
    const data = await getSingle<{ title: string }>('home', {
      locale: 'fr',
      populate: HOME_POPULATE,
      fetchImpl,
    })

    expect(data.title).toBe('Home')
    expect(calls).toHaveLength(1)
    const call = calls[0]!
    expect(call.url.origin).toBe(BASE_URL)
    expect(call.url.pathname).toBe('/api/home')
    expect(call.url.searchParams.get('locale')).toBe('fr')
    for (const [key, value] of buildPopulateParams(HOME_POPULATE)) {
      expect(call.url.searchParams.get(key)).toBe(value)
    }

    const headers = new Headers(call.init?.headers)
    expect(headers.get('Authorization')).toBe(`Bearer ${TOKEN}`)
    expect(headers.get('Accept')).toBe('application/json')
    expect(call.init?.cache).toBeUndefined()
    expect(call.init?.next).toEqual({ revalidate: 60, tags: ['strapi'] })
  })

  test('getSingle throws a typed 404 when the single type has no published data', async () => {
    const { fetchImpl } = createCaptureFetch({ data: null, meta: {} })
    const error = await getSingle('home', { locale: 'en', fetchImpl }).catch((caught) => caught)
    expect(error).toBeInstanceOf(StrapiError)
    expect((error as StrapiError).status).toBe(404)
    expect((error as StrapiError).path).toBe('home')
  })

  test('getArticles requests published articles sorted desc with cover, tags and authors', async () => {
    const { calls, fetchImpl } = createCaptureFetch({ data: [], meta: {} })
    await getArticles({ locale: 'en', fetchImpl })

    const call = calls[0]!
    expect(call.url.pathname).toBe('/api/articles')
    expect(call.url.searchParams.get('locale')).toBe('en')
    expect(call.url.searchParams.get('sort')).toBe('date:desc')
    expect(call.url.searchParams.get('pagination[pageSize]')).toBe('100')
    expect(call.url.searchParams.get('populate[0]')).toBe('cover')
    expect(call.url.searchParams.get('populate[1]')).toBe('tags')
    expect(call.url.searchParams.get('populate[2]')).toBe('authors')
    expect(call.url.searchParams.get('status')).toBeNull()
    expect(call.init?.next).toEqual({ revalidate: 60, tags: ['strapi'] })
  })

  test('getArticleBySlug filters by slug and returns null when no article matches', async () => {
    const { calls, fetchImpl } = createCaptureFetch({ data: [], meta: {} })
    const result = await getArticleBySlug('missing-slug', { locale: 'fr', fetchImpl })
    expect(result).toBeNull()

    const call = calls[0]!
    expect(call.url.searchParams.get('filters[slug][$eq]')).toBe('missing-slug')
    expect(call.url.searchParams.get('locale')).toBe('fr')
    expect(call.url.searchParams.get('pagination[pageSize]')).toBe('1')
  })

  test('draft reads bypass the Next fetch cache and request draft entries', async () => {
    const { calls, fetchImpl } = createCaptureFetch({ data: [], meta: {} })
    await getArticles({ locale: 'en', status: 'draft', fetchImpl })

    const call = calls[0]!
    expect(call.url.searchParams.get('status')).toBe('draft')
    expect(call.init?.cache).toBe('no-store')
    expect(call.init?.next).toBeUndefined()
  })

  test('preview reads also bypass the Next fetch cache', async () => {
    const { calls, fetchImpl } = createCaptureFetch({ data: { title: 'Home' }, meta: {} })
    await getSingle('home', { locale: 'en', preview: true, fetchImpl })

    const call = calls[0]!
    expect(call.init?.cache).toBe('no-store')
    expect(call.init?.next).toBeUndefined()
  })

  test('non-2xx responses throw StrapiError with status and path but never the token', async () => {
    const { fetchImpl } = createCaptureFetch({ error: 'Forbidden' }, 403)
    const error = await getSingle('home', { locale: 'en', fetchImpl }).catch((caught) => caught)

    expect(error).toBeInstanceOf(StrapiError)
    expect((error as StrapiError).status).toBe(403)
    expect((error as StrapiError).path).toBe('home')
    expect((error as Error).message).toContain('403')
    expect((error as Error).message).toContain('home')
    expect((error as Error).message).not.toContain(TOKEN)
  })

  test('network failures are wrapped in StrapiError without leaking the token', async () => {
    const fetchImpl = (async () => {
      throw new Error('connection refused')
    }) as unknown as typeof fetch
    const error = await getSingle('about', { locale: 'en', fetchImpl }).catch((caught) => caught)

    expect(error).toBeInstanceOf(StrapiError)
    expect((error as StrapiError).status).toBe(0)
    expect((error as Error).message).not.toContain(TOKEN)
  })

  test('missing configuration throws a clear StrapiConfigError', async () => {
    delete process.env.STRAPI_URL
    delete process.env.STRAPI_API_TOKEN

    const error = await getSingle('home', { locale: 'en' }).catch((caught) => caught)
    expect(error).toBeInstanceOf(StrapiConfigError)
    expect((error as Error).message).toContain('STRAPI_URL')
    expect((error as Error).message).toContain('STRAPI_API_TOKEN')
  })

  test('invalid STRAPI_URL throws a clear StrapiConfigError', async () => {
    process.env.STRAPI_URL = 'not-a-url'
    const error = await getSingle('home', { locale: 'en' }).catch((caught) => caught)
    expect(error).toBeInstanceOf(StrapiConfigError)
    expect((error as Error).message).toContain('STRAPI_URL')
  })
})
