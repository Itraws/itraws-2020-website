import type { Metadata } from 'next'
import { setRequestLocale } from 'next-intl/server'
import { Link } from '@/i18n/navigation'
import PageContainer from '@/components/PageContainer'
import PhotoPanel from '@/components/PhotoPanel'
import AfricaMapPanel from '@/components/AfricaMapPanel'
import ProductLogo from '@/components/ProductLogo'
import SectionKicker from '@/components/SectionKicker'
import JournalCard from '@/components/JournalCard'
import { Button } from '@/components/ui/button'
import { getCaller } from '@/trpc/server'
import { resolveLocale } from '@/lib/locale'
import { getPreviewState } from '@/lib/preview-server'
import { buildPageMetadata } from '@/lib/seo'

interface HomePageProps {
  params: Promise<{ locale: string }>
}

export async function generateMetadata({ params }: HomePageProps): Promise<Metadata> {
  const { locale: rawLocale } = await params
  const locale = resolveLocale(rawLocale)
  const caller = await getCaller()
  const preview = await getPreviewState()
  const previewToken = preview.previewToken
  const [settings, content] = await Promise.all([
    caller.content.getSiteSettings({ locale, previewToken }),
    caller.content.getHome({ locale, previewToken }),
  ])

  return buildPageMetadata({
    locale,
    site: settings.meta,
    title: content.metaTitle,
    description: content.metaDescription,
    path: '/',
    noindex: preview.isPreview || preview.expired,
  })
}

export default async function HomePage({ params }: HomePageProps) {
  const { locale: rawLocale } = await params
  const locale = resolveLocale(rawLocale)
  setRequestLocale(locale)

  const caller = await getCaller()
  const preview = await getPreviewState()
  const previewToken = preview.previewToken
  const [content, postsContent, blogContent] = await Promise.all([
    caller.content.getHome({ locale, previewToken }),
    caller.content.getPosts({ locale, previewToken }),
    caller.content.getBlogPage({ locale, previewToken }),
  ])
  const latestPosts = postsContent.posts.slice(0, 3)

  return (
    <>
      <section className="bg-smoke pt-10 pb-12 lg:pt-[54px] lg:pb-[66px]">
        <PageContainer>
          <div className="flex flex-col gap-10 lg:flex-row lg:items-center lg:gap-8 xl:gap-12 2xl:gap-[72px]">
            <div className="flex w-full min-w-0 flex-col items-start gap-[30px] lg:w-auto lg:flex-[650_1_0%]">
              <SectionKicker label={content.hero.kicker} />
              <h1 className="text-trim font-display text-[44px] leading-[0.95] tracking-[-0.02em] text-ink sm:text-[64px] md:text-[76px] xl:text-[96px]">
                {content.hero.headline}
              </h1>
              <p className="font-sans text-[20px] leading-[1.16] tracking-[-0.02em] text-grey sm:text-[24px] lg:max-w-[475px]">
                {content.hero.description}
              </p>
              <div className="flex flex-wrap items-start gap-[14px]">
                <Button asChild>
                  <Link href={content.hero.primaryAction.href}>
                    {content.hero.primaryAction.label}
                  </Link>
                </Button>
                <Button asChild variant="secondary" className="border-transparent hover:bg-smoke">
                  <Link href={content.hero.secondaryAction.href}>
                    {content.hero.secondaryAction.label}
                  </Link>
                </Button>
              </div>
            </div>

            <PhotoPanel
              image={content.hero.image}
              width={1920}
              height={1277}
              preload
              hero
              sizes="(min-width: 1024px) 50vw, 100vw"
              className="h-[320px] w-full sm:h-[420px] lg:h-auto lg:w-auto lg:flex-[718_1_0%] lg:aspect-[718/600]"
            />
          </div>
        </PageContainer>
      </section>

      <section className="bg-white py-14 lg:py-[88px]">
        <PageContainer>
          <div className="flex flex-col gap-10 lg:grid lg:grid-cols-[610fr_718fr] lg:items-center lg:gap-8 xl:gap-12 2xl:gap-[112px]">
            <AfricaMapPanel alt={content.mission.mapAlt} caption={content.mission.mapCaption} />

            <div className="flex w-full min-w-0 flex-col items-start gap-[22px]">
              <SectionKicker label={content.mission.kicker} />
              <h2 className="font-display text-[32px] leading-[0.95] tracking-[-0.02em] text-ink sm:text-[44px] md:text-[52px] xl:text-[64px] lg:max-w-[680px]">
                {content.mission.headline}
              </h2>
              <p className="font-sans text-[20px] leading-[1.16] tracking-[-0.02em] text-grey sm:text-[24px] lg:max-w-[600px]">
                {content.mission.description}
              </p>
              <ul className="flex flex-col items-start gap-[12px] pt-[8px]">
                {content.mission.principles.map((principle) => (
                  <li key={principle.index} className="flex items-center gap-[15px]">
                    <span className="type-label w-4 text-saddle-brown">{principle.index}</span>
                    <span className="type-body text-ink">{principle.title}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </PageContainer>
      </section>

      <section className="bg-ink py-14 lg:py-[76px]">
        <PageContainer>
          <div className="flex flex-col gap-10 lg:grid lg:grid-cols-[600fr_748fr] lg:items-center lg:gap-8 xl:gap-12 2xl:gap-[92px]">
            <div className="flex w-full min-w-0 flex-col items-start gap-[24px]">
              <SectionKicker label={content.product.kicker} tone="dark" />
              <h2>
                <ProductLogo logo={content.product.logo} />
              </h2>
              <p className="font-sans text-[20px] leading-[1.16] tracking-[-0.02em] text-wheat sm:text-[24px] lg:max-w-[506px]">
                {content.product.description}
              </p>
              <div className="flex items-start pt-[6px]">
                <Button asChild variant="yellow">
                  <Link href={content.product.action.href}>{content.product.action.label}</Link>
                </Button>
              </div>
            </div>

            <PhotoPanel
              image={content.product.image}
              width={content.product.image.width}
              height={content.product.image.height}
              imagePosition="top"
              sizes="(min-width: 1024px) 50vw, 100vw"
              className="h-[300px] w-full sm:h-[380px] lg:h-auto lg:w-auto lg:aspect-[748/416]"
            />
          </div>
        </PageContainer>
      </section>

      <section className="bg-smoke pt-14 pb-16 lg:pt-[83px] lg:pb-[90px]">
        <PageContainer className="flex flex-col gap-[30px]">
          <div className="flex flex-col items-start justify-between gap-6 lg:flex-row lg:items-end">
            <div className="flex flex-col items-start gap-[14px]">
              <SectionKicker label={content.journal.kicker} />
              <h2 className="font-display text-[32px] leading-[0.95] tracking-[-0.02em] text-ink sm:text-[44px] md:text-[52px] xl:text-[64px]">
                {content.journal.heading}
              </h2>
              <p className="type-body text-grey">{content.journal.deck}</p>
            </div>
            <Button asChild className="shrink-0">
              <Link href={content.journal.action.href}>{content.journal.action.label}</Link>
            </Button>
          </div>

          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {latestPosts.map((post) => (
              <JournalCard
                key={post.slug}
                post={post}
                locale={locale}
                categoryLabels={blogContent.categoryLabels}
                readPostLabel={blogContent.archive.readPostLabel}
              />
            ))}
          </div>
        </PageContainer>
      </section>
    </>
  )
}
