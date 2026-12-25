import createNextIntlPlugin from 'next-intl/plugin'
import type { NextConfig } from 'next'

const STRAPI_IMAGE_HOSTS = [
  'strapi-7nqfttxqa8e2c0izi9td905q.sambea.ca',
  'strapi.itraws.com',
] as const

interface RemotePattern {
  protocol: 'http' | 'https'
  hostname: string
  port?: string
}

function toRemotePattern(url: URL): RemotePattern {
  return {
    protocol: url.protocol.replace(':', '') as 'http' | 'https',
    hostname: url.hostname,
    ...(url.port ? { port: url.port } : {}),
  }
}

const remotePatterns: RemotePattern[] = []
const seenPatterns = new Set<string>()

function addRemotePattern(url: URL): void {
  const pattern = toRemotePattern(url)
  const key = `${pattern.protocol}://${pattern.hostname}${pattern.port ? `:${pattern.port}` : ''}`
  if (seenPatterns.has(key)) return
  seenPatterns.add(key)
  remotePatterns.push(pattern)
}

for (const host of STRAPI_IMAGE_HOSTS) {
  addRemotePattern(new URL(`https://${host}`))
}

const envStrapiUrl = process.env.STRAPI_URL?.trim()
if (envStrapiUrl) {
  try {
    addRemotePattern(new URL(envStrapiUrl))
  } catch {
    // Invalid STRAPI_URL is reported by lib/strapi/config at request time.
  }
}

const nextConfig: NextConfig = {
  poweredByHeader: false,
  transpilePackages: ['craft-ds'],
  images: {
    remotePatterns,
  },
}

const withNextIntl = createNextIntlPlugin()

export default withNextIntl(nextConfig)
