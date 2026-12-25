import type { Metadata } from 'next'
import { setRequestLocale } from 'next-intl/server'
import PageContainer from '@/components/PageContainer'
import SectionKicker from '@/components/SectionKicker'
import Markdown from '@/components/Markdown'
import { getCaller } from '@/trpc/server'
import { resolveLocale } from '@/lib/locale'
import { buildPageMetadata } from '@/lib/seo'

export const dynamic = 'force-dynamic'

interface PrivacyPageProps {
  params: Promise<{ locale: string }>
}

export async function generateMetadata({ params }: PrivacyPageProps): Promise<Metadata> {
  const { locale: rawLocale } = await params
  const locale = resolveLocale(rawLocale)
  const caller = await getCaller()
  const [settings, content] = await Promise.all([
    caller.content.getSiteSettings({ locale }),
    caller.content.getPrivacy({ locale }),
  ])

  return buildPageMetadata({
    locale,
    site: settings.meta,
    title: content.metaTitle,
    description: content.metaDescription,
    path: '/privacy',
  })
}

export default async function PrivacyPage({ params }: PrivacyPageProps) {
  const { locale: rawLocale } = await params
  const locale = resolveLocale(rawLocale)
  setRequestLocale(locale)

  const caller = await getCaller()
  const content = await caller.content.getPrivacy({ locale })

  return (
    <>
      <section className="bg-smoke pt-12 pb-10 lg:pt-[66px] lg:pb-[48px]">
        <PageContainer className="flex flex-col items-start gap-[22px]">
          <SectionKicker label={content.hero.kicker} />
          <h1 className="font-display text-[40px] leading-[0.95] tracking-[-0.02em] text-ink sm:text-[56px] xl:text-[72px]">
            {content.hero.headline}
          </h1>
          <p className="font-sans text-[20px] leading-[1.16] tracking-[-0.02em] text-grey sm:text-[24px] lg:max-w-[600px]">
            {content.hero.text}
          </p>
        </PageContainer>
      </section>

      <section className="bg-white pt-12 pb-16 lg:pt-[72px] lg:pb-[86px]">
        <PageContainer>
          <div className="max-w-[720px]">
            <Markdown source={content.markdown} className="prose-journal prose-legal" />
          </div>
        </PageContainer>
      </section>
    </>
  )
}
