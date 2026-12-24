<template>
  <div class="body">
    <LayoutHeader />
    <BlogHeaderHero :featured-post="featuredPost" />
    <slot />
  </div>
</template>

<script setup lang="ts">
import LayoutHeader from '~/components/layout/Header.vue'
import BlogHeaderHero from '~/components/layout/BlogHeaderHero.vue'
import { useBlogStore } from '~/stores/blog'
import { getFeaturedPost as fetchFeaturedPost, getPosts } from '~/utils/posts'

const route = useRoute()
const blogStore = useBlogStore()
const { data: blogPage } = await useAsyncData(`blog-layout-posts-${route.path}`, async () => {
  const [{ posts }, featured] = await Promise.all([
    getPosts(1, blogStore.numberPerPage),
    fetchFeaturedPost(),
  ])
  return { posts, featured }
})
const syncStore = () => {
  if (!blogPage.value) return
  blogStore.blogPosts = blogPage.value.posts
  blogStore.featuredPost = blogPage.value.featured
}
syncStore()
watch(blogPage, syncStore)
const featuredPost = computed(() => blogStore.getFeaturedPost)
</script>
