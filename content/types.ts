import type { AppLocale } from '@/i18n/routing'

export type Locale = AppLocale

export type Localized<T> = Record<Locale, T>

export interface PageLink {
  label: string
  href: string
}

export interface MediaContent {
  src: string
  alt: string
}

export interface LogoContent extends MediaContent {
  width: number
  height: number
}

export interface CaptionedImage extends MediaContent {
  caption: string
}

export interface Principle {
  index: string
  title: string
}

export interface DetailedPrinciple extends Principle {
  description: string
}

export interface HomeContent {
  metaTitle: string
  metaDescription: string
  hero: {
    kicker: string
    headline: string
    description: string
    primaryAction: PageLink
    secondaryAction: PageLink
    image: CaptionedImage
  }
  mission: {
    kicker: string
    headline: string
    description: string
    mapAlt: string
    mapCaption: string
    principles: Principle[]
  }
  product: {
    kicker: string
    logo: LogoContent
    description: string
    action: PageLink
    image: ProductHeroImage
  }
  journal: {
    kicker: string
    heading: string
    deck: string
    action: PageLink
  }
}

export interface AboutContent {
  metaTitle: string
  metaDescription: string
  hero: {
    kicker: string
    headline: string
    lead: string
    body: string
    mapAlt: string
    mapCaption: string
  }
  approach: {
    kicker: string
    heading: string
    principles: DetailedPrinciple[]
  }
  work: {
    kicker: string
    title: string
    description: string
    action: PageLink
    image: CaptionedImage
  }
}

export interface ProductHeroImage extends CaptionedImage {
  width: number
  height: number
}

export interface ProductContent {
  anchor: string
  hero: {
    category: string
    description: string
    action: PageLink
    logo: LogoContent
    imagePosition?: 'center' | 'top'
    image: ProductHeroImage
  }
  overview: {
    label: string
    heading: string
    benefits: DetailedPrinciple[]
  }
  journal: {
    label: string
    title: string
    action: PageLink
  }
}

export interface ProductsContent {
  metaTitle: string
  metaDescription: string
  heading: string
  backLink: PageLink
  externalLinkHint: string
  products: ProductContent[]
}

export interface BlogPageContent {
  metaTitle: string
  metaDescription: string
  masthead: {
    label: string
    title: string
    introduction: string
  }
  featured: {
    label: string
    actionLabel: string
  }
  archive: {
    heading: string
    postsCountLabel: string
    categoriesLabel: string
    searchLabel: string
    searchPlaceholder: string
    empty: string
    readPostLabel: string
  }
  categoryLabels: Record<string, string>
}

export interface BlogPostPageContent {
  breadcrumb: string
  publishedLabel: string
  authorLabel: string
  shareLabel: string
  shareChannels: string[]
  relatedHeading: string
  viewAllLabel: string
  illustrationAlt: string
}

export interface PrivacyContent {
  metaTitle: string
  metaDescription: string
  hero: {
    kicker: string
    headline: string
    text: string
  }
  markdown: string
}

export interface SiteMetaSettings {
  title: string
  slogan: string
  description: string
  keywords: string
  author: string
  metaImage: string
  metaImageWidth: number
  metaImageHeight: number
}

export interface NavigationItem {
  label: string
  href: string
}

export interface FooterSocialLink extends NavigationItem {
  display: boolean
}

export interface SiteNavigation {
  main: NavigationItem[]
}

export interface SiteFooterContent {
  tagline: string
  slogan: string
  findLabel: string
  socials: FooterSocialLink[]
  copyright: string
  privacyLink: PageLink
}

export interface SocialLink {
  name: string
  url: string
  display: boolean
}

export interface SiteSettingsContent {
  meta: SiteMetaSettings
  navigation: SiteNavigation
  languageLabel: string
  footer: SiteFooterContent
  socialLinks: SocialLink[]
}

export interface BlogTag {
  name: string
  slug: string
  /** English tag name kept alongside the localized `name` for search. */
  canonicalName?: string
}

export interface BlogAuthor {
  id: string
  name: string
}

export interface BlogPostSummary {
  slug: string
  documentId: string
  locale: Locale
  title: string
  excerpt: string
  date: string
  featured: boolean
  featureImage: string
  tags: BlogTag[]
  authors: BlogAuthor[]
}

export interface BlogPost extends BlogPostSummary {
  body: string
}

export interface PostsContent {
  posts: BlogPostSummary[]
  categories: string[]
}

export interface ArticlePageContent {
  article: BlogPost
  related: BlogPostSummary[]
}

export interface PostFilters {
  search?: string
  category?: string
  tagLabels?: Record<string, string>
}
