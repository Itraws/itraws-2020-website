import 'server-only'

import type { Locale } from '@/content/types'
import { getStrapiConfig } from './config'
import { ARTICLE_POPULATE, buildPopulateParams } from './populate'
import type { StrapiArticle, StrapiCollectionResponse, StrapiSingleResponse } from './types'

export class StrapiError extends Error {
  readonly status: number
  readonly path: string

  constructor(status: number, path: string, message?: string) {
    super(message ?? `Strapi request failed (${status}) for ${path}`)
    this.name = 'StrapiError'
    this.status = status
    this.path = path
  }
}

type FetchImpl = typeof fetch

interface BaseRequestOptions {
  locale: Locale
  fetchImpl?: FetchImpl
  preview?: boolean
}

interface SingleRequestOptions extends BaseRequestOptions {
  populate?: readonly string[]
}

interface ArticleRequestOptions extends BaseRequestOptions {}

const STRAPI_CACHE: { next: { revalidate: number; tags: string[] } } = {
  next: { revalidate: 60, tags: ['strapi'] },
}

type StrapiRequestInit = RequestInit & {
  next?: { revalidate?: number | false; tags?: string[] }
}

function appendPopulate(params: URLSearchParams, populate: readonly string[] | undefined): void {
  for (const [key, value] of buildPopulateParams(populate)) {
    params.append(key, value)
  }
}

async function strapiRequest<T>(
  path: string,
  params: URLSearchParams,
  options: BaseRequestOptions,
): Promise<T> {
  const config = getStrapiConfig()
  const url = `${config.url}/api/${path}?${params.toString()}`
  const headers = {
    Authorization: `Bearer ${config.token}`,
    Accept: 'application/json',
  }
  const init: StrapiRequestInit = options.preview
    ? { method: 'GET', headers, cache: 'no-store' }
    : { method: 'GET', headers, ...STRAPI_CACHE }

  const fetchImpl = options.fetchImpl ?? fetch
  let response: Response
  try {
    response = await fetchImpl(url, init)
  } catch (error) {
    throw new StrapiError(
      0,
      path,
      `Strapi request failed for ${path}: ${error instanceof Error ? error.message : 'network error'}`,
    )
  }

  if (!response.ok) {
    throw new StrapiError(response.status, path)
  }

  try {
    return (await response.json()) as T
  } catch {
    throw new StrapiError(response.status, path, `Invalid JSON from Strapi for ${path}`)
  }
}

function articleParams(locale: Locale, preview = false): URLSearchParams {
  const params = new URLSearchParams({
    locale,
    sort: 'date:desc',
    'pagination[pageSize]': '100',
  })
  if (preview) params.set('status', 'draft')
  appendPopulate(params, ARTICLE_POPULATE)
  return params
}

export async function getSingle<T>(uid: string, options: SingleRequestOptions): Promise<T> {
  const params = new URLSearchParams({ locale: options.locale })
  appendPopulate(params, options.populate)

  const body = await strapiRequest<StrapiSingleResponse<T>>(uid, params, options)
  if (body.data == null) {
    throw new StrapiError(
      404,
      uid,
      `Strapi single type ${uid} has no published entry for locale ${options.locale}`,
    )
  }
  return body.data
}

export async function getArticles(options: ArticleRequestOptions): Promise<StrapiArticle[]> {
  const articles: StrapiArticle[] = []
  let page = 1
  let pageCount = 1
  do {
    const params = articleParams(options.locale, options.preview)
    params.set('pagination[page]', String(page))
    const body = await strapiRequest<StrapiCollectionResponse<StrapiArticle>>(
      'articles',
      params,
      options,
    )
    articles.push(...(body.data ?? []))
    pageCount = body.meta?.pagination?.pageCount ?? 1
    page += 1
  } while (page <= pageCount)
  return articles
}

async function findFirstArticle(
  filterKey: string,
  filterValue: string,
  options: ArticleRequestOptions,
): Promise<StrapiArticle | null> {
  const params = articleParams(options.locale, options.preview)
  params.set(filterKey, filterValue)
  params.set('pagination[pageSize]', '1')

  const body = await strapiRequest<StrapiCollectionResponse<StrapiArticle>>(
    'articles',
    params,
    options,
  )
  return body.data?.[0] ?? null
}

export function getArticleBySlug(
  slug: string,
  options: ArticleRequestOptions,
): Promise<StrapiArticle | null> {
  return findFirstArticle('filters[slug][$eq]', slug, options)
}

export function getArticleByDocumentId(
  documentId: string,
  options: ArticleRequestOptions,
): Promise<StrapiArticle | null> {
  return findFirstArticle('filters[documentId][$eq]', documentId, options)
}
