import type { Metadata } from 'next'
import { setRequestLocale } from 'next-intl/server'
import { Link } from '@/i18n/navigation'
import PageContainer from '@/components/PageContainer'
import PhotoPanel from '@/components/PhotoPanel'
import { Button } from '@/components/ui/button'
import { productsContent } from '@/content/pages/products'
import { resolveLocale } from '@/lib/locale'
import { buildPageMetadata } from '@/lib/seo'

interface ProductsPageProps {
  params: Promise<{ locale: string }>
}

export async function generateMetadata({ params }: ProductsPageProps): Promise<Metadata> {
  const { locale: rawLocale } = await params
  const locale = resolveLocale(rawLocale)
  const content = productsContent[locale]

  return buildPageMetadata({
    locale,
    title: content.metaTitle,
    description: content.metaDescription,
    path: '/products',
  })
}

export default async function ProductsPage({ params }: ProductsPageProps) {
  const { locale: rawLocale } = await params
  const locale = resolveLocale(rawLocale)
  setRequestLocale(locale)

  const content = productsContent[locale]
  const actionHref = content.hero.action.href

  return (
    <>
      <section className="bg-smoke pt-8 pb-14 lg:pt-[34px] lg:pb-[76px]">
        <PageContainer className="flex flex-col gap-[28px]">
          <Link
            href={content.backLink.href}
            className="text-trim -my-2 block self-start py-2 font-mono text-[12px] leading-[1.35] tracking-[0.05em] text-saddle-brown uppercase transition-colors hover:text-ink"
          >
            {content.backLink.label}
          </Link>

          <div className="flex flex-col gap-10 lg:grid lg:grid-cols-[608fr_748fr] lg:items-center lg:gap-8 xl:gap-12 2xl:gap-[84px]">
            <div className="flex w-full min-w-0 flex-col items-start gap-[24px]">
              <p className="flex items-center gap-[12px] font-mono text-[12px] leading-[1.35] tracking-[0.05em] text-saddle-brown uppercase">
                <span aria-hidden="true" className="h-[3px] w-6 shrink-0 bg-tomato" />
                <span className="text-trim">{content.hero.category}</span>
              </p>
              <h1 className="text-trim font-display text-[44px] leading-[0.95] tracking-[-0.02em] text-ink sm:text-[64px] md:text-[76px] xl:text-[96px]">
                {content.hero.title}
              </h1>
              <p className="font-sans text-[20px] leading-[1.16] tracking-[-0.02em] text-grey sm:text-[24px] lg:max-w-[506px]">
                {content.hero.description}
              </p>
              {actionHref.startsWith('#') ? (
                <Button asChild>
                  <a href={actionHref}>{content.hero.action.label}</a>
                </Button>
              ) : (
                <Button asChild>
                  <Link href={actionHref}>{content.hero.action.label}</Link>
                </Button>
              )}
            </div>

            <div className="w-full">
              <PhotoPanel
                image={content.hero.image}
                width={1920}
                height={1280}
                sizes="(min-width: 1024px) 50vw, 100vw"
                className="h-[300px] w-full sm:h-[380px] lg:h-auto lg:aspect-[748/416]"
              />
            </div>
          </div>
        </PageContainer>
      </section>

      <section
        id="overview"
        className="scroll-mt-24 bg-white pt-14 pb-16 lg:pt-[72px] lg:pb-[76px]"
      >
        <PageContainer>
          <div className="flex flex-col gap-8 xl:flex-row xl:items-start xl:gap-[68px]">
            <div className="flex w-full flex-col items-start gap-[15px] xl:w-[332px] xl:shrink-0">
              <p className="text-trim font-mono text-[12px] leading-[1.35] tracking-[0.05em] text-saddle-brown uppercase">
                {content.overview.label}
              </p>
              <h2 className="font-display text-[32px] leading-[0.95] tracking-[-0.02em] text-ink capitalize sm:text-[38px] xl:text-[48px]">
                {content.overview.heading}
              </h2>
            </div>

            <div className="grid flex-1 gap-8 md:grid-cols-3">
              {content.overview.benefits.map((benefit) => (
                <div key={benefit.index} className="flex flex-col items-start gap-[14px]">
                  <div aria-hidden="true" className="h-px w-full bg-wheat" />
                  <p className="text-trim font-mono text-[12px] leading-[1.35] tracking-[0.05em] text-saddle-brown uppercase">
                    {benefit.index}
                  </p>
                  <div className="flex flex-col items-start gap-[8px] tracking-[-0.02em]">
                    <h3 className="font-sans text-[24px] leading-[1.16] font-bold text-ink">
                      {benefit.title}
                    </h3>
                    <p className="type-body text-grey">{benefit.description}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </PageContainer>
      </section>

      <section className="bg-smoke py-8 lg:py-[34px]">
        <PageContainer>
          <div className="flex flex-col gap-6 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex flex-col items-start gap-[8px]">
              <p className="text-trim font-mono text-[12px] leading-[1.35] tracking-[0.05em] text-saddle-brown uppercase">
                {content.journal.label}
              </p>
              <p className="font-sans text-[24px] leading-[1.16] font-bold tracking-[-0.02em] text-ink">
                <Link
                  href={content.journal.action.href}
                  className="transition-colors hover:text-peru"
                >
                  {content.journal.title}
                </Link>
              </p>
            </div>
            <Button
              asChild
              variant="secondary"
              className="shrink-0 self-start border-transparent sm:self-auto"
            >
              <Link href={content.journal.action.href}>{content.journal.action.label}</Link>
            </Button>
          </div>
        </PageContainer>
      </section>
    </>
  )
}
