import type { MetadataRoute } from 'next'
import { buildSitemapEntries } from '@/lib/sitemap'
import { getCaller } from '@/trpc/server'

export const dynamic = 'force-dynamic'

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const caller = await getCaller()
  const [en, fr] = await Promise.all([
    caller.content.getPosts({ locale: 'en' }),
    caller.content.getPosts({ locale: 'fr' }),
  ])

  return buildSitemapEntries({ en: en.posts, fr: fr.posts })
}
