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

  const posts = new Map<string, { slug: string; date: string }>()
  for (const post of [...en.posts, ...fr.posts]) {
    if (!posts.has(post.slug)) {
      posts.set(post.slug, { slug: post.slug, date: post.date })
    }
  }

  return buildSitemapEntries([...posts.values()])
}
