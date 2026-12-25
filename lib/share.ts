import { lookupOwn } from '@/lib/lookup'

export interface ShareLink {
  label: string
  href: string
}

export interface ShareTarget {
  url: string
  title: string
  description: string
}

const SHARE_BUILDERS: Record<string, (target: ShareTarget) => string> = {
  facebook: ({ url }) =>
    `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(url)}`,
  twitter: ({ url, title }) =>
    `https://twitter.com/intent/tweet?url=${encodeURIComponent(url)}&text=${encodeURIComponent(title)}&hashtags=itraws`,
  x: ({ url, title }) =>
    `https://twitter.com/intent/tweet?url=${encodeURIComponent(url)}&text=${encodeURIComponent(title)}&hashtags=itraws`,
  linkedin: ({ url, title, description }) =>
    `https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(url)}&title=${encodeURIComponent(title)}&summary=${encodeURIComponent(description)}`,
}

export function buildShareLinks(
  channels: readonly string[],
  target: ShareTarget,
): ShareLink[] {
  const links: ShareLink[] = []
  for (const label of channels) {
    if (!label.trim()) continue
    const builder = lookupOwn(SHARE_BUILDERS, label.trim().toLowerCase())
    if (!builder) continue
    links.push({ label, href: builder(target) })
  }
  return links
}
