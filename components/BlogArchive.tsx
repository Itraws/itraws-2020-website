'use client'

import { useMemo, useState } from 'react'
import PageContainer from '@/components/PageContainer'
import PostCard from '@/components/PostCard'
import { ALL_CATEGORY, filterPostsList } from '@/lib/post-filter'
import { lookupOwn } from '@/lib/lookup'
import { cn } from '@/lib/utils'
import type { BlogPageContent, BlogPostSummary, Locale } from '@/content/types'

interface BlogArchiveProps {
  posts: BlogPostSummary[]
  categories: string[]
  locale: Locale
  labels: BlogPageContent['archive']
  categoryLabels: BlogPageContent['categoryLabels']
}

export default function BlogArchive({
  posts,
  categories,
  locale,
  labels,
  categoryLabels,
}: BlogArchiveProps) {
  const [search, setSearch] = useState('')
  const [category, setCategory] = useState(ALL_CATEGORY)

  const filtered = useMemo(
    () => filterPostsList(posts, { search, category, tagLabels: categoryLabels }),
    [posts, search, category, categoryLabels],
  )

  const countLabel = `${String(filtered.length).padStart(2, '0')} ${labels.postsCountLabel}`

  return (
    <section className="bg-smoke pt-12 pb-16 lg:pt-[62px] lg:pb-[72px]">
      <PageContainer className="flex flex-col gap-[22px]">
        <div className="flex items-end justify-between gap-4">
          <h2 className="font-display text-[32px] leading-[0.95] tracking-[-0.02em] text-ink sm:text-[38px] xl:text-[48px]">
            {labels.heading}
          </h2>
          <p
            aria-live="polite"
            className="text-trim font-mono text-[16px] leading-[1.35] tracking-[0.05em] text-saddle-brown uppercase"
          >
            {countLabel}
          </p>
        </div>

        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <fieldset className="flex flex-wrap items-center gap-[9px]">
            <legend className="sr-only">{labels.categoriesLabel}</legend>
            {categories.map((item) => {
              const active = item === category
              return (
                <button
                  key={item}
                  type="button"
                  aria-pressed={active}
                  onClick={() => setCategory(item)}
                  className={cn(
                    'type-body inline-flex h-[50px] items-center justify-center rounded px-6 whitespace-nowrap transition-colors',
                    active ? 'bg-ink text-white' : 'bg-white text-saddle-brown hover:bg-wheat/60',
                  )}
                >
                  {lookupOwn(categoryLabels, item) ?? item}
                </button>
              )
            })}
          </fieldset>

          <div className="flex h-[42px] w-full items-center gap-[10px] rounded-input border border-wheat bg-white px-[14px] transition-colors focus-within:border-peru focus-within:ring-3 focus-within:ring-ring/30 lg:w-[286px]">
            <svg
              aria-hidden="true"
              viewBox="0 0 18 18"
              fill="none"
              className="size-[18px] shrink-0"
            >
              <path
                d="M12.45 8.1a4.35 4.35 0 1 1-8.7 0 4.35 4.35 0 0 1 8.7 0ZM11.25 11.25l3.3 3.3"
                stroke="currentColor"
                strokeWidth="1.2375"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
            <label htmlFor="blog-search" className="sr-only">
              {labels.searchLabel}
            </label>
            <input
              id="blog-search"
              name="search"
              type="search"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder={labels.searchPlaceholder}
              className="type-body h-full w-full min-w-0 bg-transparent text-ink outline-none placeholder:text-grey/70"
            />
          </div>
        </div>

        {filtered.length === 0 ? (
          <p className="type-body mt-4 rounded-journal border border-dashed border-tan bg-white p-10 text-center text-saddle-brown">
            {labels.empty}
          </p>
        ) : (
          <div className="grid gap-6 md:grid-cols-2">
            {filtered.map((post) => (
              <PostCard
                key={post.slug}
                post={post}
                locale={locale}
                categoryLabels={categoryLabels}
                readPostLabel={labels.readPostLabel}
              />
            ))}
          </div>
        )}
      </PageContainer>
    </section>
  )
}
