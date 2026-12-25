import { afterEach, beforeEach, describe, expect, mock, spyOn, test } from 'bun:test'
import { POST } from '../app/api/subscribe/route'
import { resetRateLimitStore } from '../lib/rate-limit'

const originalFetch = globalThis.fetch
const ENV_KEYS = ['RESEND_API_KEY', 'NEWSLETTER_TO', 'NEWSLETTER_FROM'] as const

let savedEnv: Partial<Record<(typeof ENV_KEYS)[number], string | undefined>> = {}
let ipCounter = 0

function nextIp(): string {
  ipCounter += 1
  return `198.51.100.${ipCounter}`
}

function makeRequest(body: unknown, ip = nextIp(), rawBody?: string): Request {
  return new Request('http://localhost/api/subscribe', {
    method: 'POST',
    headers: {
      'content-type': 'application/json',
      'x-forwarded-for': ip,
    },
    body: rawBody ?? JSON.stringify(body),
  })
}

function okResponse(): Response {
  return new Response(JSON.stringify({ id: 'email_123' }), {
    status: 200,
    headers: { 'content-type': 'application/json' },
  })
}

beforeEach(() => {
  resetRateLimitStore()
  savedEnv = {}
  for (const key of ENV_KEYS) {
    savedEnv[key] = process.env[key]
  }
  process.env.RESEND_API_KEY = 're_test_key'
  process.env.NEWSLETTER_TO = 'hello@itraws.com'
  process.env.NEWSLETTER_FROM = 'Itraws <newsletter@itraws.com>'
})

afterEach(() => {
  globalThis.fetch = originalFetch
  for (const key of ENV_KEYS) {
    const value = savedEnv[key]
    if (value === undefined) {
      delete process.env[key]
    } else {
      process.env[key] = value
    }
  }
})

describe('POST /api/subscribe', () => {
  test('returns 400 for missing name', async () => {
    const fetchMock = mock(async () => okResponse())
    globalThis.fetch = fetchMock as unknown as typeof fetch

    const response = await POST(makeRequest({ name: '   ', email: 'ada@example.com' }))
    expect(response.status).toBe(400)
    const payload = (await response.json()) as { ok: boolean; error: string }
    expect(payload.ok).toBe(false)
    expect(payload.error).toBeTruthy()
    expect(fetchMock).not.toHaveBeenCalled()
  })

  test('returns 400 for invalid email', async () => {
    const fetchMock = mock(async () => okResponse())
    globalThis.fetch = fetchMock as unknown as typeof fetch

    const response = await POST(makeRequest({ name: 'Ada', email: 'not-an-email' }))
    expect(response.status).toBe(400)
    expect(fetchMock).not.toHaveBeenCalled()
  })

  test('returns 400 for malformed or non-object JSON', async () => {
    const fetchMock = mock(async () => okResponse())
    globalThis.fetch = fetchMock as unknown as typeof fetch

    const malformed = await POST(makeRequest(null, nextIp(), '{bad json'))
    expect(malformed.status).toBe(400)

    const arrayBody = await POST(makeRequest([]))
    expect(arrayBody.status).toBe(400)
    expect(fetchMock).not.toHaveBeenCalled()
  })

  test('returns 503 when newsletter env is missing', async () => {
    delete process.env.RESEND_API_KEY
    delete process.env.NEWSLETTER_TO
    const fetchMock = mock(async () => okResponse())
    globalThis.fetch = fetchMock as unknown as typeof fetch

    const response = await POST(makeRequest({ name: 'Ada', email: 'ada@example.com' }))
    expect(response.status).toBe(503)
    const payload = (await response.json()) as { ok: boolean; error: string }
    expect(payload.ok).toBe(false)
    expect(fetchMock).not.toHaveBeenCalled()
  })

  test('sends the email and returns 200 on success', async () => {
    const fetchMock = mock(async (_input: string | URL | Request, _init?: RequestInit) =>
      okResponse(),
    )
    globalThis.fetch = fetchMock as unknown as typeof fetch

    const response = await POST(makeRequest({ name: ' Ada Lovelace ', email: ' ada@example.com ' }))
    expect(response.status).toBe(200)
    expect(await response.json()).toEqual({ ok: true })

    expect(fetchMock).toHaveBeenCalledTimes(1)
    const [url, init] = fetchMock.mock.calls[0] ?? [undefined, undefined]
    expect(url).toBe('https://api.resend.com/emails')
    expect(init?.method).toBe('POST')
    expect(init?.headers).toEqual({
      Authorization: 'Bearer re_test_key',
      'Content-Type': 'application/json',
    })
    expect(JSON.parse(String(init?.body))).toEqual({
      from: 'Itraws <newsletter@itraws.com>',
      to: ['hello@itraws.com'],
      subject: 'Newsletter subscription: Ada Lovelace',
      text: 'New newsletter subscription\n\nName: Ada Lovelace\nEmail: ada@example.com',
    })
  })

  test('uses the default sender when NEWSLETTER_FROM is unset', async () => {
    delete process.env.NEWSLETTER_FROM
    const fetchMock = mock(async (_input: string | URL | Request, _init?: RequestInit) =>
      okResponse(),
    )
    globalThis.fetch = fetchMock as unknown as typeof fetch

    const response = await POST(makeRequest({ name: 'Ada', email: 'ada@example.com' }))
    expect(response.status).toBe(200)

    const [, init] = fetchMock.mock.calls[0] ?? [undefined, undefined]
    const body = JSON.parse(String(init?.body)) as { from: string }
    expect(body.from).toBe('Itraws <onboarding@resend.dev>')
  })

  test('returns a generic 502 and logs provider errors', async () => {
    const errorSpy = spyOn(console, 'error').mockImplementation(() => {})
    try {
      const fetchMock = mock(
        async () => new Response('provider exploded secret detail', { status: 500 }),
      )
      globalThis.fetch = fetchMock as unknown as typeof fetch

      const response = await POST(makeRequest({ name: 'Ada', email: 'ada@example.com' }))
      expect(response.status).toBe(502)
      const payload = (await response.json()) as {
        ok: boolean
        error: string
      }
      expect(payload.ok).toBe(false)
      expect(payload.error).not.toContain('provider exploded secret detail')
      expect(errorSpy).toHaveBeenCalled()
    } finally {
      errorSpy.mockRestore()
    }
  })

  test('short-circuits the honeypot without sending or requiring env', async () => {
    delete process.env.RESEND_API_KEY
    delete process.env.NEWSLETTER_TO
    const fetchMock = mock(async () => okResponse())
    globalThis.fetch = fetchMock as unknown as typeof fetch

    const response = await POST(
      makeRequest({
        name: 'Bot',
        email: 'bot@example.com',
        website: 'https://spam.example',
      }),
    )
    expect(response.status).toBe(200)
    expect(await response.json()).toEqual({ ok: true })
    expect(fetchMock).not.toHaveBeenCalled()
  })

  test('rate limits to 5 requests per minute per IP', async () => {
    const fetchMock = mock(async () => okResponse())
    globalThis.fetch = fetchMock as unknown as typeof fetch
    const ip = '203.0.113.9'

    for (let attempt = 0; attempt < 5; attempt += 1) {
      const response = await POST(makeRequest({ name: 'Ada', email: 'ada@example.com' }, ip))
      expect(response.status).toBe(200)
    }

    const limited = await POST(makeRequest({ name: 'Ada', email: 'ada@example.com' }, ip))
    expect(limited.status).toBe(429)
    expect(limited.headers.get('Retry-After')).toBeTruthy()
    expect(fetchMock).toHaveBeenCalledTimes(5)
  })
})
