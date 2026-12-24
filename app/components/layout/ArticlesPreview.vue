<template>
  <div v-show="articlesDisplay" class="px-5 sm:px-6 py-6 sm:py-12 max-w-6xl mx-auto">
    <div class="w-full flex flex-col">
      <h4 class="articles-preview__link mb-5 text-rich-black font-semibold mr-4">
        <NuxtLink :to="localePath('/blog')">
          {{ contentCms }}
          <Icon
            i-type="fas"
            i-icon="arrow-right"
            i-color="red"
            i-background="false"
            class="ml-1 hvr-forward"
          />
        </NuxtLink>
      </h4>
      <div v-if="getLatestPosts" class="articles-container container flex items-center justify-between">
        <BlogCard
          v-for="post in getLatestPosts"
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
            <p class="blog-card__date">{{ formatDate(post.created_at) }}</p>
          </template>
        </BlogCard>
      </div>
      <div v-else class="articles-container">
        <p>Loading...</p>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import BlogCard from '~/components/blog/BlogCard.vue'
import Icon from '~/components/elements/Icon.vue'
import uiSettings from '~/assets/site/uisettings.json'
import { useBlogStore } from '~/stores/blog'
import { getLatestPosts as fetchLatestPosts, getPostCardColor, getPostIcon } from '~/utils/posts'

const blogStore = useBlogStore()
const route = useRoute()
const { locale } = useI18n()
const localePath = useLocalePath()

const { data: latestPostsData } = await useAsyncData(`latest-posts-${route.path}`, () =>
  fetchLatestPosts(3)
)

const syncStore = () => {
  if (latestPostsData.value) {
    blogStore.lastestPosts = latestPostsData.value
  }
}
syncStore()
watch(latestPostsData, syncStore)

const getLatestPosts = computed(() => blogStore.getLatestPosts)
const articlesDisplay = computed(() => uiSettings.blogArticlePreviewDisplay)
const contentCms = computed(() =>
  locale.value === 'en' ? uiSettings.articlePreviewEn : uiSettings.articlePreviewFr
)
</script>
