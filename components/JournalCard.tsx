import { ArrowUpRight } from 'lucide-react'
import { Link } from '@/i18n/navigation'
import { formatPostDate } from '@/lib/format'
import { lookupOwn } from '@/lib/lookup'
import type { BlogPageContent, BlogPostSummary, Locale } from '@/content/types'

interface JournalCardProps {
  post: BlogPostSummary
  locale: Locale
  categoryLabels: BlogPageContent['categoryLabels']
  readPostLabel: string
}

export default function JournalCard({
  post,
  locale,
  categoryLabels,
  readPostLabel,
}: JournalCardProps) {
  const href = `/blog/${post.slug}`
  const category = post.tags[1]?.name ?? post.tags[0]?.name ?? ''
  const categoryLabel = lookupOwn(categoryLabels, category) ?? category

  return (
    <article className="flex h-full min-h-[280px] flex-col items-start justify-between gap-6 rounded-journal border border-wheat bg-white px-[28px] py-[26px]">
      <div className="flex w-full flex-col items-start gap-[14px]">
        <p className="text-trim font-mono text-[12px] leading-[1.35] tracking-[0.05em] text-saddle-brown uppercase">
          {categoryLabel}
        </p>
        <h3 className="font-sans text-[24px] leading-[1.16] font-bold tracking-[-0.02em] text-ink">
          <Link href={href} className="transition-colors hover:text-peru">
            {post.title}
          </Link>
        </h3>
        <p className="type-body text-grey">{post.excerpt}</p>
      </div>

      <div className="flex w-full items-center justify-between">
        <time dateTime={post.date} className="type-label text-saddle-brown">
          {formatPostDate(post.date, locale)}
        </time>
        <Link
          href={href}
          aria-label={`${readPostLabel}: ${post.title}`}
          className="flex size-[36px] items-center justify-center rounded-[18px] bg-smoke text-ink transition-colors hover:bg-wheat"
        >
          <ArrowUpRight aria-hidden="true" className="size-4" />
        </Link>
      </div>
    </article>
  )
}
