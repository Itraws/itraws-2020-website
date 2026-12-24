<template>
  <div class="relative max-w-6xl mx-auto px-5 sm:px-6">
    <div class="flex justify-start">
      <div class="w-full max-wd-lg">
        <div class="breadcrumb mg-bottom-10">
          <NuxtLink to="/blog" class="breadcrumb__parent">Blog</NuxtLink>
          <Icon class="breadcrumb__icon" i-type="fas" i-icon="chevron-right" i-color="blue" i-background="false" />
          <span class="breadcrumb__child">{{ postHero.title }}</span>
        </div>
        <h1 class="hero__headline text-bold text-coconut">
          {{ postHero.title }}
        </h1>
        <p class="text-coconut">{{ postHero.excerpt }}</p>
        <p class="text-ocean-blue text-semibold">
          {{ formatDate(postHero.created_at ?? postHero.date) }}
        </p>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import Icon from '~/components/elements/Icon.vue'

interface PostHero {
  title?: string
  excerpt?: string
  date?: string
  created_at?: string
  image?: string
}

withDefaults(
  defineProps<{
    postHero?: PostHero
  }>(),
  {
    postHero: () => ({}),
  }
)
</script>
