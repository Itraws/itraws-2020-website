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

export async function fetchSiteSettings(locale: Locale): Promise<SiteSettingsContent> {
  const raw = await getSingle<StrapiSiteSetting>('site-setting', {
    locale,
    populate: SITE_SETTING_POPULATE,
  })
  return mapSiteSettings(raw)
}

export async function fetchHome(locale: Locale): Promise<HomeContent> {
  const raw = await getSingle<StrapiHome>('home', { locale, populate: HOME_POPULATE })
  return mapHome(raw)
}

export async function fetchAbout(locale: Locale): Promise<AboutContent> {
  const raw = await getSingle<StrapiAbout>('about', { locale, populate: ABOUT_POPULATE })
  return mapAbout(raw)
}

export async function fetchProducts(locale: Locale): Promise<ProductsContent> {
  const raw = await getSingle<StrapiProductsPage>('products-page', {
    locale,
    populate: PRODUCTS_PAGE_POPULATE,
  })
  return mapProducts(raw)
}

export async function fetchBlogPage(locale: Locale): Promise<BlogPageContent> {
  const raw = await getSingle<StrapiBlogPage>('blog-page', {
    locale,
    populate: BLOG_PAGE_POPULATE,
  })
  return mapBlogPage(raw)
}

export async function fetchBlogPostPage(locale: Locale): Promise<BlogPostPageContent> {
  const raw = await getSingle<StrapiBlogPostPage>('blog-post-page', {
    locale,
    populate: BLOG_POST_PAGE_POPULATE,
  })
  return mapBlogPostPage(raw)
}

export async function fetchPrivacy(locale: Locale): Promise<PrivacyContent> {
  const raw = await getSingle<StrapiPrivacy>('privacy', { locale, populate: PRIVACY_POPULATE })
  return mapPrivacy(raw)
}

export async function fetchPosts(locale: Locale): Promise<BlogPost[]> {
  const raw = await getArticles({ locale })
  return sortPosts(raw.map((article) => mapArticle(article, locale)))
}

export async function fetchPostsContent(locale: Locale): Promise<PostsContent> {
  const posts = (await fetchPosts(locale)).map(toPostSummary)
  return {
    posts,
    categories: getBlogCategories(posts),
  }
}

export async function fetchArticleBySlug(
  locale: Locale,
  slug: string,
): Promise<ArticlePageContent | null> {
  const raw = await getArticleBySlug(slug, { locale })
  if (!raw) return null

  const article = mapArticle(raw, locale)
  const all = await fetchPosts(locale)
  const related = getRelatedPosts(all.map(toPostSummary), slug, 2)

  return { article, related }
}

export async function fetchArticleAlternates(
  locale: Locale,
  slug: string,
): Promise<Partial<Record<Locale, string>>> {
  const current = await getArticleBySlug(slug, { locale })
  if (!current) return {}

  const alternates: Partial<Record<Locale, string>> = { [locale]: current.slug ?? slug }
  const documentId = current.documentId
  if (!documentId) return alternates

  const others = await Promise.all(
    LOCALES.filter((code) => code !== locale).map(async (code) => {
      const article = await getArticleByDocumentId(documentId, { locale: code })
      return [code, article?.slug ?? null] as const
    }),
  )
  for (const [code, alternateSlug] of others) {
    if (alternateSlug) alternates[code] = alternateSlug
  }
  return alternates
}
