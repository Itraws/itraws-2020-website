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
type StrapiStatus = 'published' | 'draft'

interface BaseRequestOptions {
  locale: Locale
  preview?: boolean
  status?: StrapiStatus
  fetchImpl?: FetchImpl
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

function isDraftRead(options: { preview?: boolean; status?: StrapiStatus }): boolean {
  return options.preview === true || options.status === 'draft'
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
  const draft = isDraftRead(options)
  const init: StrapiRequestInit = {
    method: 'GET',
    headers: {
      Authorization: `Bearer ${config.token}`,
      Accept: 'application/json',
    },
    ...(draft ? { cache: 'no-store' } : STRAPI_CACHE),
  }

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

function articleParams(locale: Locale, options: BaseRequestOptions): URLSearchParams {
  const params = new URLSearchParams({
    locale,
    sort: 'date:desc',
    'pagination[pageSize]': '100',
  })
  if (options.status === 'draft') params.set('status', 'draft')
  appendPopulate(params, ARTICLE_POPULATE)
  return params
}

export async function getSingle<T>(uid: string, options: SingleRequestOptions): Promise<T> {
  const params = new URLSearchParams({ locale: options.locale })
  if (options.status === 'draft') params.set('status', 'draft')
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
  const params = articleParams(options.locale, options)
  const body = await strapiRequest<StrapiCollectionResponse<StrapiArticle>>(
    'articles',
    params,
    options,
  )
  return body.data ?? []
}

export async function getArticleBySlug(
  slug: string,
  options: ArticleRequestOptions,
): Promise<StrapiArticle | null> {
  const params = articleParams(options.locale, options)
  params.set('filters[slug][$eq]', slug)
  params.set('pagination[pageSize]', '1')

  const body = await strapiRequest<StrapiCollectionResponse<StrapiArticle>>(
    'articles',
    params,
    options,
  )
  return body.data?.[0] ?? null
}
