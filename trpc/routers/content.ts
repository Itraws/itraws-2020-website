import { z } from 'zod'
import {
  fetchAbout,
  fetchArticleBySlug,
  fetchBlogPage,
  fetchBlogPostPage,
  fetchFeaturedPost,
  fetchHome,
  fetchPostsContent,
  fetchPrivacy,
  fetchProducts,
  fetchSiteSettings,
} from '@/lib/strapi/content'
import { createTRPCRouter, publicProcedure } from '../init'

const localeInput = z.object({
  locale: z.enum(['en', 'fr']),
  // Reserved for Phase 3 preview signing; ignored until preview mode lands.
  previewToken: z.string().optional(),
})

const articleInput = localeInput.extend({
  slug: z.string().min(1),
})

export const contentRouter = createTRPCRouter({
  getSiteSettings: publicProcedure
    .input(localeInput)
    .query(({ input }) => fetchSiteSettings(input.locale)),

  getHome: publicProcedure.input(localeInput).query(({ input }) => fetchHome(input.locale)),

  getAbout: publicProcedure.input(localeInput).query(({ input }) => fetchAbout(input.locale)),

  getProducts: publicProcedure.input(localeInput).query(({ input }) => fetchProducts(input.locale)),

  getBlogPage: publicProcedure.input(localeInput).query(({ input }) => fetchBlogPage(input.locale)),

  getBlogPostPage: publicProcedure
    .input(localeInput)
    .query(({ input }) => fetchBlogPostPage(input.locale)),

  getPrivacy: publicProcedure.input(localeInput).query(({ input }) => fetchPrivacy(input.locale)),

  getPosts: publicProcedure
    .input(localeInput)
    .query(({ input }) => fetchPostsContent(input.locale)),

  getFeaturedPost: publicProcedure
    .input(localeInput)
    .query(({ input }) => fetchFeaturedPost(input.locale)),

  getArticleBySlug: publicProcedure
    .input(articleInput)
    .query(({ input }) => fetchArticleBySlug(input.locale, input.slug)),
})
