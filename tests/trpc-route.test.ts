import { afterEach, beforeEach, describe, expect, test } from 'bun:test'
import { createTRPCClient, httpLink } from '@trpc/client'
import superjson from 'superjson'
import { handleTRPCRequest } from '../app/api/trpc/[trpc]/route'
import { createPreviewToken } from '../lib/preview-token'
import type { AppRouter } from '../trpc/routers/_app'
import { ARTICLE_FIXTURES, createStrapiFetchHandler } from './fixtures/strapi'

const ENV_KEYS = ['STRAPI_URL', 'STRAPI_API_TOKEN', 'PREVIEW_SECRET'] as const
const BASE_URL = 'https://strapi.example.test'
const TOKEN = 'test-read-token'
const PREVIEW_SECRET = 'test-preview-secret'
const originalFetch = globalThis.fetch

let savedEnv: Partial<Record<(typeof ENV_KEYS)[number], string | undefined>> = {}

function createClient(previewToken: string | undefined) {
  return createTRPCClient<AppRouter>({
    links: [
      httpLink({
        url: 'http://localhost/api/trpc',
        transformer: superjson,
        fetch: (input, init) =>
          handleTRPCRequest(new Request(input, init), async () => previewToken),
      }),
    ],
  })
}

beforeEach(() => {
  savedEnv = {}
  for (const key of ENV_KEYS) {
    savedEnv[key] = process.env[key]
  }
  process.env.STRAPI_URL = BASE_URL
  process.env.STRAPI_API_TOKEN = TOKEN
  process.env.PREVIEW_SECRET = PREVIEW_SECRET

  const enBase = ARTICLE_FIXTURES.en.find(
    (article) => article.slug === 'introducing-victoria-analytica',
  )!
  const frBase = ARTICLE_FIXTURES.fr.find(
    (article) => article.slug === 'introducing-victoria-analytica',
  )!
  globalThis.fetch = createStrapiFetchHandler({
    en: [{ ...enBase, documentId: 'doc-draft', slug: 'draft-en', locale: 'en' }],
    fr: [{ ...frBase, documentId: 'doc-draft', slug: 'draft-fr', locale: 'fr', draft: true }],
  }).fetchImpl as unknown as typeof fetch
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

describe('/api/trpc preview resolution', () => {
  test('client queries resolve draft-only alternates from the server preview cookie', async () => {
    const previewToken = createPreviewToken({ secret: PREVIEW_SECRET })!
    const client = createClient(previewToken)

    expect(
      await client.content.getArticleAlternates.query({ locale: 'en', slug: 'draft-en' }),
    ).toEqual({ en: 'draft-en', fr: 'draft-fr' })
  })

  test('client queries without an active preview never receive draft alternates', async () => {
    const client = createClient(undefined)

    expect(
      await client.content.getArticleAlternates.query({ locale: 'en', slug: 'draft-en' }),
    ).toEqual({ en: 'draft-en' })
  })
})
