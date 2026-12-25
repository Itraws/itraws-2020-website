import { readFile } from 'node:fs/promises'

export const DEFAULT_STRAPI_URL = 'https://strapi-7nqfttxqa8e2c0izi9td905q.sambea.ca'

export const DEFAULT_TOKEN_FILE =
  '/home/sambea/.treehouse/firstmate-7bab20/1/firstmate/config/strapi-admin-token'

const LEGACY_TOKEN_FILE =
  '/home/sambea/.treehouse/firstmate-7bab20/1/firstmate/config/strapi-admin.json'

export type JsonObject = Record<string, unknown>

export type FetchImpl = (input: string | URL | Request, init?: RequestInit) => Promise<Response>

const TRANSIENT_STATUSES = new Set([429, 500, 502, 503, 504])

export function defaultSleep(ms: number): Promise<void> {
  const { promise, resolve } = Promise.withResolvers<void>()
  setTimeout(resolve, ms)
  return promise
}

export async function resolveStrapiAdminToken(token?: string): Promise<string> {
  let resolved = token ?? process.env.STRAPI_ADMIN_TOKEN
  if (!resolved) {
    const tokenFile = process.env.STRAPI_TOKEN_FILE || DEFAULT_TOKEN_FILE
    try {
      resolved = (await readFile(tokenFile, 'utf8')).trim()
    } catch {
      resolved = undefined
    }
  }
  if (!resolved) {
    try {
      const raw = await readFile(LEGACY_TOKEN_FILE, 'utf8')
      const parsed = JSON.parse(raw) as { token?: string; adminToken?: string }
      resolved = (parsed.token ?? parsed.adminToken ?? '').trim() || undefined
    } catch {
      resolved = undefined
    }
  }
  if (!resolved) {
    throw new Error(
      'Strapi admin token not found. Set STRAPI_ADMIN_TOKEN or provide the token file.',
    )
  }
  return resolved
}

export function createStrapiAdminFetch(fetchImpl: FetchImpl, token: string): FetchImpl {
  const authHeaders = { Authorization: `Bearer ${token}` }
  return (input, init) =>
    fetchImpl(input, {
      ...init,
      headers: { ...init?.headers, ...authHeaders },
    })
}

export function resolveStrapiUrl(url?: string): string {
  return (url ?? process.env.STRAPI_URL ?? DEFAULT_STRAPI_URL).replace(/\/+$/, '')
}

export interface RequestOptions {
  method?: string
  body?: BodyInit | string | null
  headers?: Record<string, string>
  allowStatuses?: number[]
  maxAttempts?: number
  sleep?: (ms: number) => Promise<void>
}

function parseBody(bodyText: string): unknown {
  if (!bodyText) return {}
  try {
    return JSON.parse(bodyText)
  } catch {
    return { raw: bodyText }
  }
}

function errorMessage(body: unknown, fallback: string): string {
  if (body && typeof body === 'object') {
    const record = body as JsonObject
    const error = record.error as { message?: unknown } | undefined
    const message = error?.message ?? record.message ?? record.raw
    if (message !== undefined) return String(message).slice(0, 500)
  }
  return fallback
}

async function sendWithRetry(
  fetchImpl: FetchImpl,
  baseUrl: string,
  path: string,
  options: RequestOptions,
  attempt: number,
): Promise<Response> {
  const maxAttempts = options.maxAttempts ?? 8
  const sleep = options.sleep ?? defaultSleep
  const { allowStatuses: _allow, maxAttempts: _max, sleep: _sleep, ...init } = options
  const isFormData = typeof FormData !== 'undefined' && init.body instanceof FormData
  const headers: Record<string, string> = {
    ...(isFormData ? {} : { 'Content-Type': 'application/json' }),
    ...init.headers,
  }

  let response: Response
  try {
    response = await fetchImpl(`${baseUrl}${path}`, { ...init, headers })
  } catch (error) {
    if (attempt < maxAttempts) {
      await sleep(1000 * attempt)
      return sendWithRetry(fetchImpl, baseUrl, path, options, attempt + 1)
    }
    throw error
  }

  if (TRANSIENT_STATUSES.has(response.status) && attempt < maxAttempts) {
    await sleep(1000 * attempt)
    return sendWithRetry(fetchImpl, baseUrl, path, options, attempt + 1)
  }
  return response
}

export async function requestJson<T = unknown>(
  fetchImpl: FetchImpl,
  baseUrl: string,
  path: string,
  options: RequestOptions = {},
): Promise<T> {
  const response = await sendWithRetry(fetchImpl, baseUrl, path, options, 1)
  const bodyText = await response.text()
  const body = parseBody(bodyText)

  if (!response.ok) {
    throw new Error(
      `Strapi request failed: ${options.method ?? 'GET'} ${path} -> ${response.status} ${errorMessage(body, response.statusText)}`,
    )
  }
  return body as T
}

export async function requestJsonOrNull<T = unknown>(
  fetchImpl: FetchImpl,
  baseUrl: string,
  path: string,
  options: RequestOptions = {},
): Promise<T | null> {
  const response = await sendWithRetry(fetchImpl, baseUrl, path, options, 1)
  const bodyText = await response.text()
  if (response.status === 404) return null
  const body = parseBody(bodyText)
  if (!response.ok) {
    throw new Error(
      `Strapi request failed: ${options.method ?? 'GET'} ${path} -> ${response.status} ${errorMessage(body, response.statusText)}`,
    )
  }
  return body as T
}

export async function waitForStrapiReady(
  fetchImpl: FetchImpl,
  baseUrl: string,
  options: { timeoutMs?: number; intervalMs?: number; sleep?: (ms: number) => Promise<void> } = {},
): Promise<void> {
  const timeoutMs = options.timeoutMs ?? 90_000
  const intervalMs = options.intervalMs ?? 1000
  const sleep = options.sleep ?? defaultSleep
  const deadline = Date.now() + timeoutMs

  for (;;) {
    try {
      const response = await fetchImpl(`${baseUrl}/admin/init`)
      if (response.ok) return
    } catch {
      // Strapi is restarting after a Content-Type Builder change.
    }
    if (Date.now() >= deadline) {
      throw new Error(`Timed out waiting for Strapi at ${baseUrl} to become ready`)
    }
    await sleep(intervalMs)
  }
}

export function isSubsetEqual(desired: unknown, existing: unknown): boolean {
  if (desired === existing) return true
  if (!desired || !existing || typeof desired !== 'object' || typeof existing !== 'object') {
    return false
  }
  if (Array.isArray(desired) !== Array.isArray(existing)) return false
  if (Array.isArray(desired) && Array.isArray(existing)) {
    return (
      desired.length === existing.length &&
      desired.every((item, index) => isSubsetEqual(item, existing[index]))
    )
  }
  const desiredObject = desired as JsonObject
  const existingObject = existing as JsonObject
  return Object.keys(desiredObject).every((key) =>
    isSubsetEqual(desiredObject[key], existingObject[key]),
  )
}

/**
 * Compares a seed payload with a Content Manager entry. Media fields are sent as
 * file ids but come back as populated media objects (or null), so a numeric
 * expected value also matches an object carrying that `id`.
 */
export function matchesContent(expected: unknown, actual: unknown): boolean {
  if (expected === actual) return true
  if (typeof expected === 'number') {
    if (typeof actual === 'number') return expected === actual
    if (actual && typeof actual === 'object' && 'id' in actual) {
      return actual.id === expected
    }
    return false
  }
  if (expected === null) return actual === null || actual === undefined
  if (!expected || !actual || typeof expected !== 'object' || typeof actual !== 'object') {
    return false
  }
  if (Array.isArray(expected) !== Array.isArray(actual)) return false
  if (Array.isArray(expected) && Array.isArray(actual)) {
    return (
      expected.length === actual.length &&
      expected.every((item, index) => matchesContent(item, actual[index]))
    )
  }
  const expectedObject = expected as JsonObject
  const actualObject = actual as JsonObject
  return Object.keys(expectedObject).every((key) =>
    matchesContent(expectedObject[key], actualObject[key]),
  )
}
