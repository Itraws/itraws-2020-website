export interface StrapiMedia {
  id?: number
  documentId?: string
  name?: string | null
  url?: string | null
  alternativeText?: string | null
  width?: number | null
  height?: number | null
  mime?: string | null
}

export interface StrapiLink {
  label?: string | null
  href?: string | null
}

export interface StrapiCaptionedImage {
  image?: StrapiMedia | null
  caption?: string | null
}

export interface StrapiLogo {
  image?: StrapiMedia | null
  width?: number | null
  height?: number | null
  alt?: string | null
}

export interface StrapiPrinciple {
  index?: string | null
  title?: string | null
}

export interface StrapiDetailedPrinciple extends StrapiPrinciple {
  description?: string | null
}

export interface StrapiKeyLabel {
  key?: string | null
  label?: string | null
}

export interface StrapiShareChannel {
  label?: string | null
}

export interface StrapiSocialLink {
  label?: string | null
  href?: string | null
  display?: boolean | null
}

export interface StrapiArticleTag {
  name?: string | null
  slug?: string | null
  canonicalName?: string | null
}

export interface StrapiArticleAuthor {
  authorId?: string | null
  name?: string | null
}

export interface StrapiHomeHero {
  kicker?: string | null
  headline?: string | null
  description?: string | null
  primaryAction?: StrapiLink | null
  secondaryAction?: StrapiLink | null
  image?: StrapiCaptionedImage | null
}

export interface StrapiHomeMission {
  kicker?: string | null
  headline?: string | null
  description?: string | null
  mapAlt?: string | null
  mapCaption?: string | null
  principles?: StrapiPrinciple[] | null
}

export interface StrapiHomeProduct {
  kicker?: string | null
  logo?: StrapiLogo | null
  description?: string | null
  action?: StrapiLink | null
  image?: StrapiCaptionedImage | null
}

export interface StrapiHomeJournal {
  kicker?: string | null
  heading?: string | null
  deck?: string | null
  action?: StrapiLink | null
}

export interface StrapiAboutHero {
  kicker?: string | null
  headline?: string | null
  lead?: string | null
  body?: string | null
  mapAlt?: string | null
  mapCaption?: string | null
}

export interface StrapiAboutApproach {
  kicker?: string | null
  heading?: string | null
  principles?: StrapiDetailedPrinciple[] | null
}

export interface StrapiAboutWork {
  kicker?: string | null
  title?: string | null
  description?: string | null
  action?: StrapiLink | null
  image?: StrapiCaptionedImage | null
}

export interface StrapiProductShowcase {
  anchor?: string | null
  category?: string | null
  description?: string | null
  action?: StrapiLink | null
  logo?: StrapiLogo | null
  imagePosition?: 'center' | 'top' | null
  image?: StrapiCaptionedImage | null
  overviewLabel?: string | null
  overviewHeading?: string | null
  benefits?: StrapiDetailedPrinciple[] | null
  journalLabel?: string | null
  journalTitle?: string | null
  journalAction?: StrapiLink | null
}

export interface StrapiBlogMasthead {
  label?: string | null
  title?: string | null
  introduction?: string | null
}

export interface StrapiBlogFeatured {
  label?: string | null
  actionLabel?: string | null
}

export interface StrapiBlogArchive {
  heading?: string | null
  postsCountLabel?: string | null
  categoriesLabel?: string | null
  searchLabel?: string | null
  searchPlaceholder?: string | null
  empty?: string | null
  readPostLabel?: string | null
}

export interface StrapiSiteFooter {
  tagline?: string | null
  slogan?: string | null
  findLabel?: string | null
  copyright?: string | null
  socials?: StrapiSocialLink[] | null
  privacyLink?: StrapiLink | null
}

export interface StrapiPrivacyHero {
  kicker?: string | null
  headline?: string | null
  text?: string | null
}

export interface StrapiSiteSetting {
  title?: string | null
  slogan?: string | null
  description?: string | null
  keywords?: string | null
  author?: string | null
  metaImage?: StrapiMedia | null
  metaImageWidth?: number | null
  metaImageHeight?: number | null
  navigation?: StrapiLink[] | null
  languageLabel?: string | null
  footer?: StrapiSiteFooter | null
  socialLinks?: StrapiSocialLink[] | null
}

export interface StrapiHome {
  metaTitle?: string | null
  metaDescription?: string | null
  hero?: StrapiHomeHero | null
  mission?: StrapiHomeMission | null
  product?: StrapiHomeProduct | null
  journal?: StrapiHomeJournal | null
}

export interface StrapiAbout {
  metaTitle?: string | null
  metaDescription?: string | null
  hero?: StrapiAboutHero | null
  approach?: StrapiAboutApproach | null
  work?: StrapiAboutWork | null
}

export interface StrapiProductsPage {
  metaTitle?: string | null
  metaDescription?: string | null
  heading?: string | null
  backLink?: StrapiLink | null
  externalLinkHint?: string | null
  products?: StrapiProductShowcase[] | null
}

export interface StrapiBlogPage {
  metaTitle?: string | null
  metaDescription?: string | null
  masthead?: StrapiBlogMasthead | null
  featured?: StrapiBlogFeatured | null
  archive?: StrapiBlogArchive | null
  categoryLabels?: StrapiKeyLabel[] | null
}

export interface StrapiBlogPostPage {
  breadcrumb?: string | null
  publishedLabel?: string | null
  authorLabel?: string | null
  shareLabel?: string | null
  shareChannels?: StrapiShareChannel[] | null
  relatedHeading?: string | null
  viewAllLabel?: string | null
  illustrationAlt?: string | null
}

export interface StrapiPrivacy {
  metaTitle?: string | null
  metaDescription?: string | null
  hero?: StrapiPrivacyHero | null
  markdown?: string | null
}

export interface StrapiArticle {
  id?: number
  documentId?: string
  locale?: string | null
  title?: string | null
  slug?: string | null
  excerpt?: string | null
  date?: string | null
  featured?: boolean | null
  cover?: StrapiMedia | null
  content?: string | null
  tags?: StrapiArticleTag[] | null
  authors?: StrapiArticleAuthor[] | null
}

export interface StrapiSingleResponse<T> {
  data: T | null
  meta?: Record<string, unknown>
}

export interface StrapiCollectionResponse<T> {
  data: T[]
  meta?: {
    pagination?: {
      page?: number
      pageSize?: number
      pageCount?: number
      total?: number
    }
  }
}
