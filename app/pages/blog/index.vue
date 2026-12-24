<template>
  <main class="flex-grow">
    <section class="relative max-w-6xl mx-auto px-5 sm:px-6">
      <BlogHeaderHero :featured-post="featuredPost" />
    </section>
    <!-- filterbar -->
    <section class="relative">
      <FilterBar @change-search-input="updateSearchInput" />
    </section>
    <!-- blog list -->
    <section class="relative section--white-smoke">
      <div class="max-w-6xl mx-auto px-5 sm:px-6">
        <div class="py-12 sm:py-20">
          <BlogCard
            v-for="post in pageList"
            :key="post.slug"
            :card-color="getPostCardColor(post)"
            i-type="fas"
            :i-icon="getPostIcon(post)"
            i-color="blue"
            i-background="true"
            :i-link="localePath(`/blog/${post.slug}`)"
          >
            <template #postCategory>
              <p v-if="post.tags[0]" class="blog-card__category">
                {{ post.tags[0].name }}
              </p>
            </template>
            <template #postTag>
              <p v-if="post.tags[1]" class="blog-card__posttype">
                {{ post.tags[1].name }}
              </p>
            </template>
            <template #postTitle>
              <h3 class="blog-card__title mg-bottom-2">
                <NuxtLink :to="localePath(`/blog/${post.slug}`)">{{ post.title }}</NuxtLink>
              </h3>
            </template>
            <template #postExcerp>
              <p class="blog-card__excerp">{{ post.excerpt }}</p>
            </template>
            <template #postDate>
              <p class="blog-card__date">
                {{ formatDate(post.created_at) }}
              </p>
            </template>
          </BlogCard>
          <Pagination :filter-data="search" />
        </div>
      </div>
    </section>
  </main>
</template>

<script setup lang="ts">
import BlogHeaderHero from '~/components/layout/BlogHeaderHero.vue'
import FilterBar from '~/components/elements/FilterBar.vue'
import BlogCard from '~/components/blog/BlogCard.vue'
import Pagination from '~/components/elements/Pagination.vue'
import { useBlogStore } from '~/stores/blog'
import { usePaginationStore } from '~/stores/pagination'
import {
  getFeaturedPost as fetchFeaturedPost,
  getPostCardColor,
  getPostIcon,
  getPosts,
} from '~/utils/posts'

const route = useRoute()
const blogStore = useBlogStore()
const paginationStore = usePaginationStore()
const localePath = useLocalePath()
const search = ref('')

const { data: blogPage } = await useAsyncData(`blog-posts-${route.path}`, async () => {
  const [{ posts, meta }, featured] = await Promise.all([
    getPosts(1, blogStore.numberPerPage),
    fetchFeaturedPost(),
  ])
  return { posts, meta, featured }
})

const syncStore = () => {
  if (!blogPage.value) return
  blogStore.blogPosts = blogPage.value.posts
  blogStore.featuredPost = blogPage.value.featured
  paginationStore.setPagination(blogPage.value.meta)
}
syncStore()
watch(blogPage, syncStore)

const featuredPost = computed(() => blogStore.getFeaturedPost)
const pageList = computed(() => blogStore.getFilteredPosts(search.value))

const updateSearchInput = (input: string) => {
  search.value = input
}
</script>
