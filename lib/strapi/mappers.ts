import type {
  AboutContent,
  BlogPageContent,
  BlogPost,
  BlogPostPageContent,
  CaptionedImage,
  FooterSocialLink,
  HomeContent,
  Locale,
  LogoContent,
  PageLink,
  PrivacyContent,
  ProductHeroImage,
  ProductsContent,
  SiteFooterContent,
  SiteSettingsContent,
  SocialLink,
} from '@/content/types'
import { slugify } from '@/lib/slugify'
import { getStrapiConfig } from './config'
import type {
  StrapiAbout,
  StrapiArticle,
  StrapiBlogPage,
  StrapiBlogPostPage,
  StrapiCaptionedImage,
  StrapiHome,
  StrapiLink,
  StrapiLogo,
  StrapiPrivacy,
  StrapiProductShowcase,
  StrapiProductsPage,
  StrapiSiteFooter,
  StrapiSiteSetting,
} from './types'

export class StrapiMappingError extends Error {
  constructor(message: string) {
    super(message)
    this.name = 'StrapiMappingError'
  }
}

export function mediaUrl(url: string | null | undefined): string {
  if (!url) return ''
  if (/^https?:\/\//i.test(url)) return url
  const origin = new URL(getStrapiConfig().origin).origin
  const pathname = url.startsWith('/') ? url : `/${url}`
  return `${origin}${pathname}`
}

function requireComponent<T>(value: T | null | undefined, field: string): T {
  if (value == null) {
    throw new StrapiMappingError(`Missing Strapi field: ${field}`)
  }
  return value
}

function mapLink(link: StrapiLink | null | undefined): PageLink {
  return {
    label: link?.label ?? '',
    href: link?.href ?? '',
  }
}

function mapLogo(logo: StrapiLogo | null | undefined, field: string): LogoContent {
  const component = requireComponent(logo, field)
  const image = requireComponent(component.image, `${field}.image`)
  return {
    src: mediaUrl(image.url),
    alt: component.alt ?? image.alternativeText ?? '',
    width: component.width ?? image.width ?? 0,
    height: component.height ?? image.height ?? 0,
  }
}

function mapCaptionedImage(
  raw: StrapiCaptionedImage | null | undefined,
  field: string,
): CaptionedImage {
  const component = requireComponent(raw, field)
  const image = requireComponent(component.image, `${field}.image`)
  return {
    src: mediaUrl(image.url),
    alt: image.alternativeText ?? '',
    caption: component.caption ?? '',
  }
}

function productImageFallback(url: string | null | undefined): { width: number; height: number } {
  if (url?.includes('golooka')) return { width: 2736, height: 1824 }
  return { width: 1920, height: 1280 }
}

function mapProductHeroImage(
  raw: StrapiCaptionedImage | null | undefined,
  field: string,
): ProductHeroImage {
  const component = requireComponent(raw, field)
  const image = requireComponent(component.image, `${field}.image`)
  const captioned = mapCaptionedImage(component, field)
  const fallback = productImageFallback(image.url)

  return {
    ...captioned,
    width: image.width ?? fallback.width,
    height: image.height ?? fallback.height,
  }
}

function mapFooter(footer: StrapiSiteFooter | null | undefined): SiteFooterContent {
  const component = requireComponent(footer, 'site-setting.footer')
  return {
    tagline: component.tagline ?? '',
    slogan: component.slogan ?? '',
    findLabel: component.findLabel ?? '',
    socials: (component.socials ?? []).map(
      (social): FooterSocialLink => ({
        label: social.label ?? '',
        href: social.href ?? '',
        display: social.display !== false,
      }),
    ),
    copyright: component.copyright ?? '',
    privacyLink: mapLink(component.privacyLink),
  }
}

export function mapSiteSettings(raw: StrapiSiteSetting): SiteSettingsContent {
  const footer = mapFooter(raw.footer)
  const rawSocialLinks = raw.socialLinks ?? []
  const socialLinks: SocialLink[] =
    rawSocialLinks.length > 0
      ? rawSocialLinks.map((social) => ({
          name: social.label ?? '',
          url: social.href ?? '',
          display: social.display !== false,
        }))
      : footer.socials.map((social) => ({
          name: social.label,
          url: social.href,
          display: social.display,
        }))

  return {
    meta: {
      title: raw.title ?? '',
      slogan: raw.slogan ?? '',
      description: raw.description ?? '',
      keywords: raw.keywords ?? '',
      author: raw.author ?? '',
      metaImage: mediaUrl(raw.metaImage?.url),
      metaImageWidth: raw.metaImageWidth ?? raw.metaImage?.width ?? 0,
      metaImageHeight: raw.metaImageHeight ?? raw.metaImage?.height ?? 0,
    },
    navigation: {
      main: (raw.navigation ?? []).map(mapLink),
    },
    languageLabel: raw.languageLabel ?? '',
    footer,
    socialLinks,
  }
}

export function mapHome(raw: StrapiHome): HomeContent {
  const hero = requireComponent(raw.hero, 'home.hero')
  const mission = requireComponent(raw.mission, 'home.mission')
  const product = requireComponent(raw.product, 'home.product')
  const journal = requireComponent(raw.journal, 'home.journal')

  return {
    metaTitle: raw.metaTitle ?? '',
    metaDescription: raw.metaDescription ?? '',
    hero: {
      kicker: hero.kicker ?? '',
      headline: hero.headline ?? '',
      description: hero.description ?? '',
      primaryAction: mapLink(hero.primaryAction),
      secondaryAction: mapLink(hero.secondaryAction),
      image: mapCaptionedImage(hero.image, 'home.hero.image'),
    },
    mission: {
      kicker: mission.kicker ?? '',
      headline: mission.headline ?? '',
      description: mission.description ?? '',
      mapAlt: mission.mapAlt ?? '',
      mapCaption: mission.mapCaption ?? '',
      principles: (mission.principles ?? []).map((principle) => ({
        index: principle.index ?? '',
        title: principle.title ?? '',
      })),
    },
    product: {
      kicker: product.kicker ?? '',
      logo: mapLogo(product.logo, 'home.product.logo'),
      description: product.description ?? '',
      action: mapLink(product.action),
      image: mapProductHeroImage(product.image, 'home.product.image'),
    },
    journal: {
      kicker: journal.kicker ?? '',
      heading: journal.heading ?? '',
      deck: journal.deck ?? '',
      action: mapLink(journal.action),
    },
  }
}

export function mapAbout(raw: StrapiAbout): AboutContent {
  const hero = requireComponent(raw.hero, 'about.hero')
  const approach = requireComponent(raw.approach, 'about.approach')
  const work = requireComponent(raw.work, 'about.work')

  return {
    metaTitle: raw.metaTitle ?? '',
    metaDescription: raw.metaDescription ?? '',
    hero: {
      kicker: hero.kicker ?? '',
      headline: hero.headline ?? '',
      lead: hero.lead ?? '',
      body: hero.body ?? '',
      mapAlt: hero.mapAlt ?? '',
      mapCaption: hero.mapCaption ?? '',
    },
    approach: {
      kicker: approach.kicker ?? '',
      heading: approach.heading ?? '',
      principles: (approach.principles ?? []).map((principle) => ({
        index: principle.index ?? '',
        title: principle.title ?? '',
        description: principle.description ?? '',
      })),
    },
    work: {
      kicker: work.kicker ?? '',
      title: work.title ?? '',
      description: work.description ?? '',
      action: mapLink(work.action),
      image: mapCaptionedImage(work.image, 'about.work.image'),
    },
  }
}

function mapProductShowcase(product: StrapiProductShowcase, index: number) {
  const field = `products-page.products[${index}]`
  return {
    anchor: product.anchor ?? '',
    hero: {
      category: product.category ?? '',
      description: product.description ?? '',
      action: mapLink(product.action),
      logo: mapLogo(product.logo, `${field}.logo`),
      imagePosition: product.imagePosition === 'top' ? ('top' as const) : ('center' as const),
      image: mapProductHeroImage(product.image, `${field}.image`),
    },
    overview: {
      label: product.overviewLabel ?? '',
      heading: product.overviewHeading ?? '',
      benefits: (product.benefits ?? []).map((benefit) => ({
        index: benefit.index ?? '',
        title: benefit.title ?? '',
        description: benefit.description ?? '',
      })),
    },
    journal: {
      label: product.journalLabel ?? '',
      title: product.journalTitle ?? '',
      action: mapLink(product.journalAction),
    },
  }
}

export function mapProducts(raw: StrapiProductsPage): ProductsContent {
  return {
    metaTitle: raw.metaTitle ?? '',
    metaDescription: raw.metaDescription ?? '',
    heading: raw.heading ?? '',
    backLink: mapLink(raw.backLink),
    externalLinkHint: raw.externalLinkHint ?? '',
    products: (raw.products ?? []).map(mapProductShowcase),
  }
}

export function mapBlogPage(raw: StrapiBlogPage): BlogPageContent {
  const masthead = requireComponent(raw.masthead, 'blog-page.masthead')
  const featured = requireComponent(raw.featured, 'blog-page.featured')
  const archive = requireComponent(raw.archive, 'blog-page.archive')
  const categoryLabels: Record<string, string> = {}
  for (const entry of raw.categoryLabels ?? []) {
    if (entry.key) categoryLabels[entry.key] = entry.label ?? ''
  }

  return {
    metaTitle: raw.metaTitle ?? '',
    metaDescription: raw.metaDescription ?? '',
    masthead: {
      label: masthead.label ?? '',
      title: masthead.title ?? '',
      introduction: masthead.introduction ?? '',
    },
    featured: {
      label: featured.label ?? '',
      actionLabel: featured.actionLabel ?? '',
    },
    archive: {
      heading: archive.heading ?? '',
      postsCountLabel: archive.postsCountLabel ?? '',
      categoriesLabel: archive.categoriesLabel ?? '',
      searchLabel: archive.searchLabel ?? '',
      searchPlaceholder: archive.searchPlaceholder ?? '',
      empty: archive.empty ?? '',
      readPostLabel: archive.readPostLabel ?? '',
    },
    categoryLabels,
  }
}

export function mapBlogPostPage(raw: StrapiBlogPostPage): BlogPostPageContent {
  return {
    breadcrumb: raw.breadcrumb ?? '',
    publishedLabel: raw.publishedLabel ?? '',
    authorLabel: raw.authorLabel ?? '',
    shareLabel: raw.shareLabel ?? '',
    shareChannels: (raw.shareChannels ?? []).map((channel) => channel.label ?? ''),
    relatedHeading: raw.relatedHeading ?? '',
    viewAllLabel: raw.viewAllLabel ?? '',
    illustrationAlt: raw.illustrationAlt ?? '',
  }
}

export function mapPrivacy(raw: StrapiPrivacy): PrivacyContent {
  const hero = requireComponent(raw.hero, 'privacy.hero')
  return {
    metaTitle: raw.metaTitle ?? '',
    metaDescription: raw.metaDescription ?? '',
    hero: {
      kicker: hero.kicker ?? '',
      headline: hero.headline ?? '',
      text: hero.text ?? '',
    },
    markdown: raw.markdown ?? '',
  }
}

function normalizeArticleDate(value: string | null | undefined): string {
  const raw = value ?? ''
  const match = /^\d{4}-\d{2}-\d{2}/.exec(raw)
  return match ? match[0] : raw
}

export function mapArticle(raw: StrapiArticle, fallbackLocale: Locale = 'en'): BlogPost {
  const locale: Locale = raw.locale === 'fr' || raw.locale === 'en' ? raw.locale : fallbackLocale
  return {
    slug: raw.slug ?? '',
    documentId: raw.documentId ?? raw.slug ?? '',
    locale,
    title: raw.title ?? '',
    excerpt: raw.excerpt ?? '',
    date: normalizeArticleDate(raw.date),
    featured: raw.featured === true,
    featureImage: mediaUrl(raw.cover?.url),
    tags: (raw.tags ?? []).map((tag) => {
      const name = tag.name?.trim() ?? ''
      const canonicalName = tag.canonicalName?.trim()
      const slug = tag.slug?.trim() || slugify(canonicalName || name)
      return {
        name,
        slug,
        ...(canonicalName ? { canonicalName } : {}),
      }
    }),
    authors: (raw.authors ?? []).map((author) => {
      const name = author.name?.trim() ?? ''
      return {
        id: author.authorId?.trim() || slugify(name),
        name,
      }
    }),
    body: raw.content ?? '',
  }
}
