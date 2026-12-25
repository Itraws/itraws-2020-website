import createNextIntlPlugin from 'next-intl/plugin'
import type { NextConfig } from 'next'

const STRAPI_IMAGE_HOSTS = [
  'strapi-7nqfttxqa8e2c0izi9td905q.sambea.ca',
  'strapi.itraws.com',
] as const

function toRemotePattern(url: URL) {
  return {
    protocol: url.protocol.replace(':', '') as 'http' | 'https',
    hostname: url.hostname,
    ...(url.port ? { port: url.port } : {}),
  }
}

const remoteHosts = new Set<string>(STRAPI_IMAGE_HOSTS)
const envStrapiUrl = process.env.STRAPI_URL?.trim()
if (envStrapiUrl) {
  try {
    remoteHosts.add(new URL(envStrapiUrl).host)
  } catch {
    // Invalid STRAPI_URL is reported by lib/strapi/config at request time.
  }
}

const nextConfig: NextConfig = {
  poweredByHeader: false,
  transpilePackages: ['craft-ds'],
  images: {
    remotePatterns: [...remoteHosts].map((host) => toRemotePattern(new URL(`https://${host}`))),
  },
}

const withNextIntl = createNextIntlPlugin()

export default withNextIntl(nextConfig)
