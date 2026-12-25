export class StrapiConfigError extends Error {
  constructor(message: string) {
    super(message)
    this.name = 'StrapiConfigError'
  }
}

export interface StrapiConfig {
  /** Base URL without a trailing slash, e.g. https://cms.example.com */
  url: string
  /** Scheme + host used to resolve /uploads media URLs. */
  origin: string
  token: string
}

export function getStrapiConfig(): StrapiConfig {
  const rawUrl = process.env.STRAPI_URL?.trim()
  const token = process.env.STRAPI_API_TOKEN?.trim()
  const missing: string[] = []
  if (!rawUrl) missing.push('STRAPI_URL')
  if (!token) missing.push('STRAPI_API_TOKEN')

  if (missing.length > 0 || !rawUrl || !token) {
    throw new StrapiConfigError(
      `Strapi is not configured: set ${missing.join(' and ')} as server-side environment variables`,
    )
  }

  let parsed: URL
  try {
    parsed = new URL(rawUrl)
  } catch {
    throw new StrapiConfigError(
      'Strapi is not configured: STRAPI_URL must be an absolute http(s) URL',
    )
  }

  if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
    throw new StrapiConfigError(
      'Strapi is not configured: STRAPI_URL must be an absolute http(s) URL',
    )
  }

  return {
    url: rawUrl.replace(/\/+$/, ''),
    origin: parsed.origin,
    token,
  }
}

export function getStrapiBaseUrl(): string {
  return getStrapiConfig().url
}
