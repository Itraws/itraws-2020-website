import type { Metadata } from 'next'
import { Fragment } from 'react'
import { setRequestLocale } from 'next-intl/server'
import { Link } from '@/i18n/navigation'
import PageContainer from '@/components/PageContainer'
import PhotoPanel from '@/components/PhotoPanel'
import ProductLogo from '@/components/ProductLogo'
import { Button } from '@/components/ui/button'
import { getCaller } from '@/trpc/server'
import { resolveLocale } from '@/lib/locale'
import { getPreviewState } from '@/lib/preview-server'
import { buildPageMetadata } from '@/lib/seo'
import { cn } from '@/lib/utils'

interface ProductsPageProps {
  params: Promise<{ locale: string }>
}

export async function generateMetadata({ params }: ProductsPageProps): Promise<Metadata> {
  const { locale: rawLocale } = await params
  const locale = resolveLocale(rawLocale)
  const caller = await getCaller()
  const preview = await getPreviewState()
  const previewToken = preview.previewToken
  const [settings, content] = await Promise.all([
    caller.content.getSiteSettings({ locale, previewToken }),
    caller.content.getProducts({ locale, previewToken }),
  ])

  return buildPageMetadata({
    locale,
    site: settings.meta,
    title: content.metaTitle,
    description: content.metaDescription,
    path: '/products',
    noindex: preview.isPreview || preview.expired,
  })
}

export default async function ProductsPage({ params }: ProductsPageProps) {
  const { locale: rawLocale } = await params
  const locale = resolveLocale(rawLocale)
  setRequestLocale(locale)

  const caller = await getCaller()
  const preview = await getPreviewState()
  const content = await caller.content.getProducts({
    locale,
    previewToken: preview.previewToken,
  })

  return (
    <>
      <h1 className="sr-only">{content.heading}</h1>
      {content.products.map((product, index) => {
        const actionHref = product.hero.action.href
        const isAnchor = actionHref.startsWith('#')
        const isExternal = /^https?:\/\//.test(actionHref)

        return (
          <Fragment key={product.anchor}>
            <section
              className={cn(
                'bg-smoke pt-8 pb-14 lg:pt-[34px] lg:pb-[76px]',
                index > 0 && 'border-t border-wheat',
              )}
            >
              <PageContainer className="flex flex-col gap-[28px]">
                {index === 0 ? (
                  <Link
                    href={content.backLink.href}
                    className="text-trim -my-2 block self-start py-2 font-mono text-[12px] leading-[1.35] tracking-[0.05em] text-saddle-brown uppercase transition-colors hover:text-ink"
                  >
                    {content.backLink.label}
                  </Link>
                ) : null}

                <div className="flex flex-col gap-10 lg:grid lg:grid-cols-[608fr_748fr] lg:items-center lg:gap-8 xl:gap-12 2xl:gap-[84px]">
                  <div className="flex w-full min-w-0 flex-col items-start gap-[24px]">
                    <p className="flex items-center gap-[12px] font-mono text-[12px] leading-[1.35] tracking-[0.05em] text-saddle-brown uppercase">
                      <span aria-hidden="true" className="h-[3px] w-6 shrink-0 bg-tomato" />
                      <span className="text-trim">{product.hero.category}</span>
                    </p>
                    <h2>
                      <ProductLogo logo={product.hero.logo} />
                    </h2>
                    <p className="font-sans text-[20px] leading-[1.16] tracking-[-0.02em] text-grey sm:text-[24px] lg:max-w-[506px]">
                      {product.hero.description}
                    </p>
                    {isAnchor ? (
                      <Button asChild>
                        <a href={actionHref}>{product.hero.action.label}</a>
                      </Button>
                    ) : isExternal ? (
                      <Button asChild>
                        <a href={actionHref} target="_blank" rel="noopener noreferrer">
                          {product.hero.action.label}
                          <span className="sr-only">{content.externalLinkHint}</span>
                        </a>
                      </Button>
                    ) : (
                      <Button asChild>
                        <Link href={actionHref}>{product.hero.action.label}</Link>
                      </Button>
                    )}
                  </div>

                  <div className="w-full">
                    <PhotoPanel
                      image={product.hero.image}
                      width={product.hero.image.width}
                      height={product.hero.image.height}
                      sizes="(min-width: 1024px) 50vw, 100vw"
                      imagePosition={product.hero.imagePosition}
                      className="h-[300px] w-full sm:h-[380px] lg:h-auto lg:aspect-[748/416]"
                    />
                  </div>
                </div>
              </PageContainer>
            </section>

            <section
              id={product.anchor}
              className="scroll-mt-24 bg-white pt-14 pb-16 lg:pt-[72px] lg:pb-[76px]"
            >
              <PageContainer>
                <div className="flex flex-col gap-8 xl:flex-row xl:items-start xl:gap-[68px]">
                  <div className="flex w-full flex-col items-start gap-[15px] xl:w-[332px] xl:shrink-0">
                    <p className="text-trim font-mono text-[12px] leading-[1.35] tracking-[0.05em] text-saddle-brown uppercase">
                      {product.overview.label}
                    </p>
                    <h3 className="font-display text-[32px] leading-[0.95] tracking-[-0.02em] text-ink capitalize sm:text-[38px] xl:text-[48px]">
                      {product.overview.heading}
                    </h3>
                  </div>

                  <div className="grid flex-1 gap-8 md:grid-cols-3">
                    {product.overview.benefits.map((benefit) => (
                      <div key={benefit.index} className="flex flex-col items-start gap-[14px]">
                        <div aria-hidden="true" className="h-px w-full bg-wheat" />
                        <p className="text-trim font-mono text-[12px] leading-[1.35] tracking-[0.05em] text-saddle-brown uppercase">
                          {benefit.index}
                        </p>
                        <div className="flex flex-col items-start gap-[8px] tracking-[-0.02em]">
                          <h4 className="font-sans text-[24px] leading-[1.16] font-bold text-ink">
                            {benefit.title}
                          </h4>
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
                      {product.journal.label}
                    </p>
                    <p className="font-sans text-[24px] leading-[1.16] font-bold tracking-[-0.02em] text-ink">
                      <Link
                        href={product.journal.action.href}
                        className="transition-colors hover:text-peru"
                      >
                        {product.journal.title}
                      </Link>
                    </p>
                  </div>
                  <Button
                    asChild
                    variant="secondary"
                    className="shrink-0 self-start border-transparent sm:self-auto"
                  >
                    <Link href={product.journal.action.href}>{product.journal.action.label}</Link>
                  </Button>
                </div>
              </PageContainer>
            </section>
          </Fragment>
        )
      })}
    </>
  )
}
