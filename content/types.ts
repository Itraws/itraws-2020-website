import type { AppLocale } from '@/i18n/routing'

export type Locale = AppLocale

export type Localized<T> = Record<Locale, T>

export interface PageLink {
  label: string
  href: string
}

export interface HeroContent {
  headline: string
  text: string
  button?: PageLink
}

export interface ProductItem {
  name: string
  imageUrl: string
  linkUrl?: string
}

export interface HomeCardOne {
  headline: string
  text: string
  links: PageLink[]
}

export interface HomeCardTwo {
  headline: string
  text: string
  subscribeLabel: string
}

export interface HomeContent {
  metaTitle: string
  metaDescription: string
  hero: HeroContent
  cardOne: HomeCardOne
  cardTwo: HomeCardTwo
}

export interface AboutSection {
  headline: string
  paragraph: string
}

export interface AboutContent {
  metaTitle: string
  metaDescription: string
  hero: HeroContent
  mission: AboutSection
  sectionOne: AboutSection
  sectionTwo: AboutSection
  sectionThree: AboutSection & { points: string[] }
}

export interface ProductsContent {
  metaTitle: string
  metaDescription: string
  hero: HeroContent
  products: ProductItem[]
}

export interface PrivacyContent {
  metaTitle: string
  metaDescription: string
  hero: HeroContent
  markdown: string
}

export interface NavigationItem {
  label: string
  href: string
}

export interface SiteNavigation {
  main: NavigationItem[]
  secondary: NavigationItem[]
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

export interface SocialLink {
  name: string
  url: string
  display: boolean
}

export interface BlogTag {
  name: string
  slug: string
}

export interface BlogAuthor {
  id: string
  name: string
}

export interface BlogPostSummary {
  slug: string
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

export interface BlogPagination {
  page: number
  pages: number
  total: number
  next: number | null
  prev: number | null
}

export interface BlogPostsPage {
  posts: BlogPost[]
  meta: BlogPagination
}

export interface PostFilters {
  search?: string
  category?: string
}
