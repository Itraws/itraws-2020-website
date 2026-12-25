import { z } from 'zod'
import {
  fetchAbout,
  fetchArticleAlternates,
  fetchArticleBySlug,
  fetchBlogPage,
  fetchBlogPostPage,
  fetchHome,
  fetchPostsContent,
  fetchPrivacy,
  fetchProducts,
  fetchSiteSettings,
} from '@/lib/strapi/content'
import { createTRPCRouter, publicProcedure } from '../init'

const localeInput = z.object({
  locale: z.enum(['en', 'fr']),
  previewToken: z.string().min(1).max(2048).optional(),
})

const articleInput = localeInput.extend({
  slug: z.string().min(1),
})

export const contentRouter = createTRPCRouter({
  getSiteSettings: publicProcedure
    .input(localeInput)
    .query(({ input }) => fetchSiteSettings(input.locale, input.previewToken)),

  getHome: publicProcedure
    .input(localeInput)
    .query(({ input }) => fetchHome(input.locale, input.previewToken)),

  getAbout: publicProcedure
    .input(localeInput)
    .query(({ input }) => fetchAbout(input.locale, input.previewToken)),

  getProducts: publicProcedure
    .input(localeInput)
    .query(({ input }) => fetchProducts(input.locale, input.previewToken)),

  getBlogPage: publicProcedure
    .input(localeInput)
    .query(({ input }) => fetchBlogPage(input.locale, input.previewToken)),

  getBlogPostPage: publicProcedure
    .input(localeInput)
    .query(({ input }) => fetchBlogPostPage(input.locale, input.previewToken)),

  getPrivacy: publicProcedure
    .input(localeInput)
    .query(({ input }) => fetchPrivacy(input.locale, input.previewToken)),

  getPosts: publicProcedure
    .input(localeInput)
    .query(({ input }) => fetchPostsContent(input.locale, input.previewToken)),

  getArticleBySlug: publicProcedure
    .input(articleInput)
    .query(({ input }) => fetchArticleBySlug(input.locale, input.slug, input.previewToken)),

  getArticleAlternates: publicProcedure
    .input(articleInput)
    .query(({ input }) => fetchArticleAlternates(input.locale, input.slug, input.previewToken)),
})
