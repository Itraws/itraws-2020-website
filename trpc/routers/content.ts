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

function previewToken(input: { previewToken?: string }, context: { previewToken?: string }) {
  return context.previewToken ?? input.previewToken
}

export const contentRouter = createTRPCRouter({
  getSiteSettings: publicProcedure
    .input(localeInput)
    .query(({ input, ctx }) => fetchSiteSettings(input.locale, previewToken(input, ctx))),

  getHome: publicProcedure
    .input(localeInput)
    .query(({ input, ctx }) => fetchHome(input.locale, previewToken(input, ctx))),

  getAbout: publicProcedure
    .input(localeInput)
    .query(({ input, ctx }) => fetchAbout(input.locale, previewToken(input, ctx))),

  getProducts: publicProcedure
    .input(localeInput)
    .query(({ input, ctx }) => fetchProducts(input.locale, previewToken(input, ctx))),

  getBlogPage: publicProcedure
    .input(localeInput)
    .query(({ input, ctx }) => fetchBlogPage(input.locale, previewToken(input, ctx))),

  getBlogPostPage: publicProcedure
    .input(localeInput)
    .query(({ input, ctx }) => fetchBlogPostPage(input.locale, previewToken(input, ctx))),

  getPrivacy: publicProcedure
    .input(localeInput)
    .query(({ input, ctx }) => fetchPrivacy(input.locale, previewToken(input, ctx))),

  getPosts: publicProcedure
    .input(localeInput)
    .query(({ input, ctx }) => fetchPostsContent(input.locale, previewToken(input, ctx))),

  getArticleBySlug: publicProcedure
    .input(articleInput)
    .query(({ input, ctx }) =>
      fetchArticleBySlug(input.locale, input.slug, previewToken(input, ctx)),
    ),

  getArticleAlternates: publicProcedure
    .input(articleInput)
    .query(({ input, ctx }) =>
      fetchArticleAlternates(input.locale, input.slug, previewToken(input, ctx)),
    ),
})
