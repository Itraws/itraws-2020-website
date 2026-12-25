import type { Metadata } from 'next'
import { setRequestLocale } from 'next-intl/server'
import { Link } from '@/i18n/navigation'
import PageContainer from '@/components/PageContainer'
import PhotoPanel from '@/components/PhotoPanel'
import AfricaMapPanel from '@/components/AfricaMapPanel'
import SectionKicker from '@/components/SectionKicker'
import { Button } from '@/components/ui/button'
import { getCaller } from '@/trpc/server'
import { resolveLocale } from '@/lib/locale'
import { getPreviewState } from '@/lib/preview-server'
import { buildPageMetadata } from '@/lib/seo'

interface AboutPageProps {
  params: Promise<{ locale: string }>
}

export async function generateMetadata({ params }: AboutPageProps): Promise<Metadata> {
  const { locale: rawLocale } = await params
  const locale = resolveLocale(rawLocale)
  const caller = await getCaller()
  const preview = await getPreviewState()
  const previewToken = preview.previewToken
  const [settings, content] = await Promise.all([
    caller.content.getSiteSettings({ locale, previewToken }),
    caller.content.getAbout({ locale, previewToken }),
  ])

  return buildPageMetadata({
    locale,
    site: settings.meta,
    title: content.metaTitle,
    description: content.metaDescription,
    path: '/about',
    noindex: preview.isPreview || preview.expired,
  })
}

export default async function AboutPage({ params }: AboutPageProps) {
  const { locale: rawLocale } = await params
  const locale = resolveLocale(rawLocale)
  setRequestLocale(locale)

  const caller = await getCaller()
  const preview = await getPreviewState()
  const content = await caller.content.getAbout({
    locale,
    previewToken: preview.previewToken,
  })

  return (
    <>
      <section className="bg-smoke pt-12 pb-14 lg:pt-[66px] lg:pb-[74px]">
        <PageContainer>
          <div className="flex flex-col gap-10 lg:grid lg:grid-cols-[730fr_610fr] lg:items-center lg:gap-8 xl:gap-12 2xl:gap-[100px]">
            <div className="flex w-full min-w-0 flex-col items-start gap-[26px]">
              <SectionKicker label={content.hero.kicker} />
              <h1 className="font-display text-[36px] leading-[0.95] tracking-[-0.02em] text-ink sm:text-[52px] md:text-[64px] xl:text-[80px]">
                {content.hero.headline}
              </h1>
              <div className="flex max-w-[600px] flex-col items-start gap-[16px] font-sans tracking-[-0.02em] text-grey">
                <p className="text-[20px] leading-[1.16] sm:text-[24px]">{content.hero.lead}</p>
                <p className="type-body text-pretty">{content.hero.body}</p>
              </div>
            </div>

            <AfricaMapPanel alt={content.hero.mapAlt} caption={content.hero.mapCaption} bordered />
          </div>
        </PageContainer>
      </section>

      <section className="bg-white pt-14 pb-16 lg:pt-[75px] lg:pb-[86px]">
        <PageContainer className="flex flex-col gap-[36px]">
          <div className="flex flex-col items-start gap-[18px]">
            <SectionKicker label={content.approach.kicker} />
            <h2 className="font-display text-[32px] leading-[0.95] tracking-[-0.02em] text-ink capitalize sm:text-[38px] xl:text-[48px]">
              {content.approach.heading}
            </h2>
          </div>

          <div className="grid gap-8 md:grid-cols-3">
            {content.approach.principles.map((principle) => (
              <div key={principle.index} className="flex flex-col items-start gap-[16px]">
                <div aria-hidden="true" className="h-px w-full bg-wheat" />
                <p className="type-label text-saddle-brown">{principle.index}</p>
                <div className="flex flex-col items-start gap-[10px] tracking-[-0.02em]">
                  <h3 className="font-sans text-[24px] leading-[1.16] font-bold text-ink">
                    {principle.title}
                  </h3>
                  <p className="type-body text-grey">{principle.description}</p>
                </div>
              </div>
            ))}
          </div>
        </PageContainer>
      </section>

      <section className="bg-ink pt-14 lg:pt-[70px]">
        <PageContainer className="flex flex-col gap-[48px] lg:gap-[70px]">
          <div className="flex flex-col gap-10 lg:grid lg:grid-cols-[600fr_748fr] lg:items-center lg:gap-8 xl:gap-12 2xl:gap-[92px]">
            <div className="flex w-full min-w-0 flex-col items-start gap-[25px]">
              <SectionKicker label={content.work.kicker} tone="dark" />
              <h2 className="font-display text-[40px] leading-[0.95] tracking-[-0.02em] text-white sm:text-[52px] xl:text-[64px]">
                {content.work.title}
              </h2>
              <p className="font-sans text-[20px] leading-[1.16] tracking-[-0.02em] text-wheat sm:text-[24px] lg:max-w-[526px]">
                {content.work.description}
              </p>
              <Button asChild variant="yellow">
                <Link href={content.work.action.href}>{content.work.action.label}</Link>
              </Button>
            </div>

            <PhotoPanel
              image={content.work.image}
              width={1920}
              height={1280}
              sizes="(min-width: 1024px) 50vw, 100vw"
              className="h-[300px] w-full sm:h-[380px] lg:h-auto lg:w-auto lg:aspect-[748/416]"
            />
          </div>

          <div aria-hidden="true" className="h-px w-full bg-wheat opacity-27" />
        </PageContainer>
      </section>
    </>
  )
}
