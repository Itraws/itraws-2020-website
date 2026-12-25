import type {
  AboutContent,
  ArticlePageContent,
  BlogPageContent,
  BlogPost,
  BlogPostPageContent,
  HomeContent,
  Locale,
  PostsContent,
  PrivacyContent,
  ProductsContent,
  SiteSettingsContent,
} from '@/content/types'
import { LOCALES } from '@/lib/locale'
import { isValidPreviewToken } from '@/lib/preview-token'
import { getArticleByDocumentId, getArticleBySlug, getArticles, getSingle } from './client'
import { getBlogCategories, getRelatedPosts, sortPosts, toPostSummary } from './articles'
import {
  mapAbout,
  mapArticle,
  mapBlogPage,
  mapBlogPostPage,
  mapHome,
  mapPrivacy,
  mapProducts,
  mapSiteSettings,
} from './mappers'
import {
  ABOUT_POPULATE,
  BLOG_PAGE_POPULATE,
  BLOG_POST_PAGE_POPULATE,
  HOME_POPULATE,
  PRIVACY_POPULATE,
  PRODUCTS_PAGE_POPULATE,
  SITE_SETTING_POPULATE,
} from './populate'
import type {
  StrapiAbout,
  StrapiBlogPage,
  StrapiBlogPostPage,
  StrapiHome,
  StrapiPrivacy,
  StrapiProductsPage,
  StrapiSiteSetting,
} from './types'

export async function fetchSiteSettings(
  locale: Locale,
  previewToken?: string,
): Promise<SiteSettingsContent> {
  const raw = await getSingle<StrapiSiteSetting>('site-setting', {
    locale,
    populate: SITE_SETTING_POPULATE,
    preview: isValidPreviewToken(previewToken),
  })
  return mapSiteSettings(raw)
}

export async function fetchHome(locale: Locale, previewToken?: string): Promise<HomeContent> {
  const raw = await getSingle<StrapiHome>('home', {
    locale,
    populate: HOME_POPULATE,
    preview: isValidPreviewToken(previewToken),
  })
  return mapHome(raw)
}

export async function fetchAbout(locale: Locale, previewToken?: string): Promise<AboutContent> {
  const raw = await getSingle<StrapiAbout>('about', {
    locale,
    populate: ABOUT_POPULATE,
    preview: isValidPreviewToken(previewToken),
  })
  return mapAbout(raw)
}

export async function fetchProducts(
  locale: Locale,
  previewToken?: string,
): Promise<ProductsContent> {
  const raw = await getSingle<StrapiProductsPage>('products-page', {
    locale,
    populate: PRODUCTS_PAGE_POPULATE,
    preview: isValidPreviewToken(previewToken),
  })
  return mapProducts(raw)
}

export async function fetchBlogPage(
  locale: Locale,
  previewToken?: string,
): Promise<BlogPageContent> {
  const raw = await getSingle<StrapiBlogPage>('blog-page', {
    locale,
    populate: BLOG_PAGE_POPULATE,
    preview: isValidPreviewToken(previewToken),
  })
  return mapBlogPage(raw)
}

export async function fetchBlogPostPage(
  locale: Locale,
  previewToken?: string,
): Promise<BlogPostPageContent> {
  const raw = await getSingle<StrapiBlogPostPage>('blog-post-page', {
    locale,
    populate: BLOG_POST_PAGE_POPULATE,
    preview: isValidPreviewToken(previewToken),
  })
  return mapBlogPostPage(raw)
}

export async function fetchPrivacy(locale: Locale, previewToken?: string): Promise<PrivacyContent> {
  const raw = await getSingle<StrapiPrivacy>('privacy', {
    locale,
    populate: PRIVACY_POPULATE,
    preview: isValidPreviewToken(previewToken),
  })
  return mapPrivacy(raw)
}

export async function fetchPosts(locale: Locale, previewToken?: string): Promise<BlogPost[]> {
  const raw = await getArticles({ locale, preview: isValidPreviewToken(previewToken) })
  return sortPosts(raw.map((article) => mapArticle(article, locale)))
}

export async function fetchPostsContent(
  locale: Locale,
  previewToken?: string,
): Promise<PostsContent> {
  const posts = (await fetchPosts(locale, previewToken)).map(toPostSummary)
  return {
    posts,
    categories: getBlogCategories(posts),
  }
}

export async function fetchArticleBySlug(
  locale: Locale,
  slug: string,
  previewToken?: string,
): Promise<ArticlePageContent | null> {
  const preview = isValidPreviewToken(previewToken)
  const raw = await getArticleBySlug(slug, { locale, preview })
  if (!raw) return null

  const article = mapArticle(raw, locale)
  const all = await fetchPosts(locale, previewToken)
  const related = getRelatedPosts(all.map(toPostSummary), slug, 2)

  return { article, related }
}

export async function fetchArticleAlternates(
  locale: Locale,
  slug: string,
  previewToken?: string,
): Promise<Partial<Record<Locale, string>>> {
  const preview = isValidPreviewToken(previewToken)
  const current = await getArticleBySlug(slug, { locale, preview })
  if (!current) return {}

  const alternates: Partial<Record<Locale, string>> = { [locale]: current.slug ?? slug }
  const documentId = current.documentId
  if (!documentId) return alternates

  const others = await Promise.all(
    LOCALES.filter((code) => code !== locale).map(async (code) => {
      const article = await getArticleByDocumentId(documentId, { locale: code, preview })
      return [code, article?.slug ?? null] as const
    }),
  )
  for (const [code, alternateSlug] of others) {
    if (alternateSlug) alternates[code] = alternateSlug
  }
  return alternates
}
