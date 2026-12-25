import type { Metadata } from 'next'
import type { ReactNode } from 'react'
import Image from 'next/image'
import { setRequestLocale } from 'next-intl/server'
import { ArrowRight, ArrowUpRight } from 'lucide-react'
import { Container, Section } from 'craft-ds/ds'
import BrandCard from '@/components/BrandCard'
import BrandLogo from '@/components/BrandLogo'
import ShowcaseFooter from '@/components/ShowcaseFooter'
import ShowcaseNav from '@/components/ShowcaseNav'
import SubscribeInput from '@/components/SubscribeInput'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { BRAND_PALETTE, PALETTE_GROUPS, TYPE_SCALE } from '@/lib/design-tokens'
import { resolveLocale } from '@/lib/locale'

export const metadata: Metadata = {
  title: 'Design System',
  description: 'ITRAWS brand tokens, typography, assets and UI primitives.',
  robots: { index: false, follow: false },
}

const BUTTON_VARIANTS = [
  { variant: 'default', label: 'default — Primary' },
  { variant: 'secondary', label: 'secondary' },
  { variant: 'emphasis', label: 'emphasis' },
  { variant: 'yellow', label: 'yellow' },
  { variant: 'blue', label: 'blue' },
  { variant: 'purple', label: 'purple' },
  { variant: 'outline', label: 'outline' },
  { variant: 'ghost', label: 'ghost' },
  { variant: 'destructive', label: 'destructive' },
  { variant: 'link', label: 'link' },
] as const

const BADGE_VARIANTS = [
  { variant: 'default', label: 'default — Primary' },
  { variant: 'secondary', label: 'secondary' },
  { variant: 'emphasis', label: 'emphasis' },
  { variant: 'yellow', label: 'yellow' },
  { variant: 'label', label: 'label — Label-Icon' },
  { variant: 'outline', label: 'outline' },
  { variant: 'destructive', label: 'destructive' },
  { variant: 'ghost', label: 'ghost' },
  { variant: 'link', label: 'link' },
] as const

const ARROWS = [
  { src: '/brand/arrow-right-tan.svg', label: 'arrow-right-tan', width: 16, height: 16 },
  { src: '/brand/arrow-right-dark.svg', label: 'arrow-right-dark', width: 16, height: 16 },
  {
    src: '/brand/arrow-right-orange.svg',
    label: 'arrow-right-orange',
    width: 10.6667,
    height: 10.6667,
  },
] as const

function SectionIntro({
  eyebrow,
  heading,
  children,
}: {
  eyebrow: string
  heading: string
  children?: ReactNode
}) {
  return (
    <div className="flex flex-col gap-3">
      <p className="type-data text-peru">{eyebrow}</p>
      <h2 className="type-section-heading text-ink">{heading}</h2>
      {children ? <p className="max-w-3xl type-body text-saddle-brown">{children}</p> : null}
    </div>
  )
}

export default async function DesignSystemPage({
  params,
}: {
  params: Promise<{ locale: string }>
}) {
  const { locale } = await params
  const currentLocale = resolveLocale(locale)
  setRequestLocale(currentLocale)

  return (
    <>
      <Section className="bg-background pt-8 pb-0 sm:pt-10">
        <Container className="max-w-[var(--container-page)] px-6 py-10 sm:px-10 sm:py-12">
          <p className="type-data text-peru">04 - Components</p>
          <h1 className="type-display mt-3 text-ink">Design System</h1>
          <p className="mt-6 max-w-3xl type-body text-saddle-brown">
            ITRAWS brand tokens, type scale, exported assets and UI primitives. Temporary showcase
            for Phase 2; page redesigns land in Phase 3.
          </p>
        </Container>
      </Section>

      <Section id="palette" className="scroll-mt-24 border-t border-wheat">
        <Container className="max-w-[var(--container-page)] px-6 py-12 sm:px-10 sm:py-16">
          <SectionIntro eyebrow="02 - Color" heading="Palette" />
          <div className="mt-10 flex flex-col gap-10">
            {PALETTE_GROUPS.map((group) => (
              <div key={group}>
                <h3 className="type-data text-peru">{group}</h3>
                <ul className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
                  {BRAND_PALETTE.filter((color) => color.group === group).map((color) => (
                    <li key={color.token} className="rounded-[16px] border border-tan bg-white p-4">
                      <div
                        className="h-24 rounded-input border border-wheat"
                        style={{ backgroundColor: `var(${color.token})` }}
                      />
                      <p className="mt-3 text-base font-bold text-ink">{color.name}</p>
                      <p className="type-label mt-1 text-saddle-brown">{color.token}</p>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </Container>
      </Section>

      <Section id="typography" className="scroll-mt-24 border-t border-wheat">
        <Container className="max-w-[var(--container-page)] px-6 py-12 sm:px-10 sm:py-16">
          <SectionIntro eyebrow="03 - Typography" heading="Typography">
            Three typefaces working in concert, each with a fixed role. Misuse dilutes the brand.
          </SectionIntro>
          <div className="mt-10">
            {TYPE_SCALE.map((role) => (
              <article
                key={role.role}
                className="border-t border-wheat py-8 first:border-t-0 first:pt-0"
              >
                <p className="type-label text-peru">{role.role}</p>
                <p className={`mt-4 text-ink ${role.utility}`}>{role.sample}</p>
                {role.utility === 'type-label' ? (
                  <p className="type-data mt-4 text-ink">
                    [ Sunnyside Ambassador ] · Install Complete · 2,400 kWh · Jan 2025
                  </p>
                ) : null}
                <p className="type-label mt-4 text-saddle-brown">{role.utility}</p>
              </article>
            ))}
          </div>
        </Container>
      </Section>

      <Section id="assets" className="scroll-mt-24 border-t border-wheat">
        <Container className="max-w-[var(--container-page)] px-6 py-12 sm:px-10 sm:py-16">
          <SectionIntro eyebrow="01 - Logos & Assets" heading="Logos & Africa assets" />

          <div className="mt-10 grid gap-4 md:grid-cols-2">
            <div className="flex min-h-[160px] items-center justify-center rounded-card border border-wheat bg-smoke p-6">
              <BrandLogo height={40} />
            </div>
            <div className="flex min-h-[160px] items-center justify-center rounded-card border border-tan bg-ink p-6">
              <BrandLogo variant="light" height={40} />
            </div>
          </div>

          <div className="mt-10">
            <h3 className="type-data text-peru">Arrows</h3>
            <ul className="mt-4 flex flex-wrap gap-4">
              {ARROWS.map((arrow) => (
                <li
                  key={arrow.label}
                  className="flex items-center gap-3 rounded-journal border border-tan bg-white px-4 py-3"
                >
                  <Image
                    src={arrow.src}
                    alt={arrow.label}
                    width={arrow.width}
                    height={arrow.height}
                    unoptimized
                  />
                  <span className="type-label text-saddle-brown">{arrow.label}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="mt-10">
            <h3 className="type-data text-peru">Africa</h3>
            <div className="mt-4 grid gap-6 lg:grid-cols-2">
              <figure className="relative flex min-h-[320px] items-center justify-center overflow-hidden rounded-card border border-tan bg-smoke p-6">
                <Image
                  src="/brand/ellipse-glow.svg"
                  alt=""
                  aria-hidden="true"
                  width={792}
                  height={803.138}
                  unoptimized
                  className="pointer-events-none absolute h-auto w-[80%] opacity-80"
                />
                <Image
                  src="/brand/africa-outline.svg"
                  alt="Africa outline map"
                  width={618.75}
                  height={618.75}
                  unoptimized
                  className="relative h-auto w-full max-w-[360px]"
                />
              </figure>
              <figure className="flex min-h-[320px] items-center justify-center rounded-card border border-tan bg-white p-6">
                <Image
                  src="/brand/africa-countries.svg"
                  alt="Africa map with country outlines"
                  width={767.824}
                  height={698}
                  unoptimized
                  className="h-auto w-full max-w-[420px]"
                />
              </figure>
            </div>
          </div>
        </Container>
      </Section>

      <Section id="buttons" className="scroll-mt-24 border-t border-wheat">
        <Container className="max-w-[var(--container-page)] px-6 py-12 sm:px-10 sm:py-16">
          <SectionIntro eyebrow="04 - Components" heading="Buttons" />
          <ul className="mt-10 flex flex-wrap items-start gap-6">
            {BUTTON_VARIANTS.map((item) => (
              <li key={item.variant} className="flex flex-col items-start gap-2">
                <Button variant={item.variant}>Get Started</Button>
                <span className="type-label text-saddle-brown">{item.label}</span>
              </li>
            ))}
            <li className="flex flex-col items-start gap-2">
              <Button variant="icon" size="icon" type="button" aria-label="Open">
                <ArrowUpRight className="size-5" />
              </Button>
              <span className="type-label text-saddle-brown">icon</span>
            </li>
          </ul>
        </Container>
      </Section>

      <Section id="badges" className="scroll-mt-24 border-t border-wheat">
        <Container className="max-w-[var(--container-page)] px-6 py-12 sm:px-10 sm:py-16">
          <SectionIntro eyebrow="04 - Components" heading="Badges" />
          <ul className="mt-10 flex flex-wrap items-start gap-6">
            {BADGE_VARIANTS.map((item) => (
              <li key={item.variant} className="flex flex-col items-start gap-2">
                <Badge variant={item.variant}>
                  Get Started
                  {item.variant === 'label' ? (
                    <span
                      aria-hidden="true"
                      className="inline-flex size-[15px] items-center justify-center rounded-full border border-tan"
                    >
                      <ArrowRight className="size-2.5" />
                    </span>
                  ) : null}
                </Badge>
                <span className="type-label text-saddle-brown">{item.label}</span>
              </li>
            ))}
          </ul>
        </Container>
      </Section>

      <Section id="inputs" className="scroll-mt-24 border-t border-wheat">
        <Container className="max-w-[var(--container-page)] px-6 py-12 sm:px-10 sm:py-16">
          <SectionIntro eyebrow="04 - Components" heading="Inputs" />
          <div className="mt-10 grid gap-8 lg:grid-cols-2">
            <div className="max-w-sm space-y-2">
              <Label htmlFor="ds-email">Email address</Label>
              <Input id="ds-email" name="email" type="email" placeholder="you@example.com" />
            </div>
            <div className="rounded-input border border-tan bg-white p-6">
              <p className="type-label mb-4 text-saddle-brown">Subscribe Input Item</p>
              <SubscribeInput />
            </div>
          </div>
        </Container>
      </Section>

      <Section id="cards" className="scroll-mt-24 border-t border-wheat">
        <Container className="max-w-[var(--container-page)] px-6 py-12 sm:px-10 sm:py-16">
          <SectionIntro eyebrow="04 - Components" heading="Cards" />
          <div className="mt-10 grid gap-6 lg:grid-cols-2">
            <div className="flex flex-col gap-2">
              <p className="type-label text-tan">card - primary</p>
              <BrandCard
                variant="primary"
                label="Label"
                title="Title Sample"
                description="Lorem Ipsum is simply dummy text of the printing and typesetting industry."
                href="#cards"
              />
            </div>
            <div className="flex flex-col gap-2">
              <p className="type-label text-tan">card - secondary</p>
              <BrandCard
                variant="secondary"
                label="Label"
                title="Title Sample"
                description="Lorem Ipsum is simply dummy text of the printing and typesetting industry."
              />
            </div>
          </div>
        </Container>
      </Section>

      <Section id="chrome" className="scroll-mt-24 border-t border-wheat">
        <div className="mx-auto flex max-w-page flex-col gap-6 px-6 py-12 sm:px-10 sm:py-16">
          <SectionIntro eyebrow="Landing Page / Components" heading="Navigation & Footer" />
        </div>
        <ShowcaseNav locale={currentLocale} />
        <div className="mx-auto mt-6 flex max-w-page flex-col gap-2 px-6 pb-12 sm:px-10">
          <p className="type-label text-tan">landing / footer</p>
        </div>
        <ShowcaseFooter />
      </Section>

      <Section className="border-t border-wheat">
        <Container className="max-w-[var(--container-page)] px-6 py-12 sm:px-10 sm:py-16">
          <SectionIntro eyebrow="Notes" heading="Phase 2 boundary">
            The page redesigns that consume these primitives are Phase 3. Existing routes, metadata
            and i18n routing are unchanged and this showcase is excluded from the sitemap.
          </SectionIntro>
        </Container>
      </Section>
    </>
  )
}
