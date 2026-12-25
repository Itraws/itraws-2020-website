// Explicit Strapi REST populate paths. Strapi returns list/component/media
// fields only when they are requested; dotted paths populate nested media and
// repeatable components (see Strapi 'Populate components' docs).

export const SITE_SETTING_POPULATE = [
  'metaImage',
  'navigation',
  'footer',
  'footer.socials',
  'footer.privacyLink',
  'socialLinks',
] as const

export const HOME_POPULATE = [
  'hero',
  'hero.primaryAction',
  'hero.secondaryAction',
  'hero.image',
  'hero.image.image',
  'mission',
  'mission.principles',
  'product',
  'product.logo',
  'product.logo.image',
  'product.action',
  'product.image',
  'product.image.image',
  'journal',
  'journal.action',
] as const

export const ABOUT_POPULATE = [
  'hero',
  'approach',
  'approach.principles',
  'work',
  'work.action',
  'work.image',
  'work.image.image',
] as const

export const PRODUCTS_PAGE_POPULATE = [
  'backLink',
  'products',
  'products.action',
  'products.logo',
  'products.logo.image',
  'products.image',
  'products.image.image',
  'products.benefits',
  'products.journalAction',
] as const

export const BLOG_PAGE_POPULATE = ['masthead', 'featured', 'archive', 'categoryLabels'] as const

export const BLOG_POST_PAGE_POPULATE = ['shareChannels'] as const

export const PRIVACY_POPULATE = ['hero'] as const

export const ARTICLE_POPULATE = ['cover', 'tags', 'authors'] as const

export function buildPopulateParams(paths: readonly string[] | undefined): Array<[string, string]> {
  if (!paths || paths.length === 0) return []
  return paths.map((path, index) => [`populate[${index}]`, path])
}
