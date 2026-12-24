<template>
  <main v-if="post" class="flex-grow">
    <section class="relative w-full py-20 sm:py-32 flex flex-col justify-center section--dark">
      <BlogPostHeaderHero
        :post-hero="{
          title: post.title,
          excerpt: post.excerpt,
          date: post.created_at,
          image: post.feature_image,
        }"
      />
    </section>
    <!-- meta bar -->
    <section class="relative post-meta-section w-full">
      <PostMetaBar
        :authors="post.authors"
        :post-url="fullPageUrl"
        :post-title="post.title"
        :post-description="post.excerpt"
        post-hash-tag="itraws"
      />
    </section>
    <!-- post body -->
    <section class="relative">
      <div class="max-w-6xl mx-auto px-5 sm:px-6">
        <section class="py-12 sm:py-20 blog-container">
          <article class="blog-post">
            <MDCRenderer :body="post.body" :data="post.data" />
          </article>
        </section>
      </div>
    </section>
    <section class="relative articles-preview">
      <ArticlesPreview />
    </section>
  </main>
</template>

<script setup lang="ts">
import BlogPostHeaderHero from '~/components/layout/BlogPostHeaderHero.vue'
import PostMetaBar from '~/components/elements/PostMetaBar.vue'
import ArticlesPreview from '~/components/layout/ArticlesPreview.vue'
import { getSinglePost } from '~/utils/posts'

const route = useRoute()
const slug = computed(() => String(route.params.slug ?? ''))

const { data, error } = await useAsyncData(
  `blog-post-${route.path}`,
  () => getSinglePost(slug.value),
  { watch: [slug] }
)

if (error.value || !data.value) {
  throw createError({
    statusCode: 404,
    statusMessage: 'Post not found',
    message: error.value?.message || 'Post not found',
  })
}

const post = computed(() => data.value!)
const fullPageUrl = computed(() => 'https://www.itraws.com' + route.fullPath)
</script>
