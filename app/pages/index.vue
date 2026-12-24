<template>
  <main class="flex-grow">
    <section class="relative max-w-6xl mx-auto px-5 sm:px-6">
      <LandingHero
        page-title="home"
        :hero-headline="hero.headline"
        :hero-text="hero.text"
        :hero-button-to="hero.button_url"
        :hero-button-text="hero.button_value"
      />
    </section>
    <section class="relative articles-preview">
      <LayoutArticlesPreview />
    </section>
  </main>
</template>

<script setup lang="ts">
import LandingHero from '~/components/layout/HeaderHero.vue'
import LayoutArticlesPreview from '~/components/layout/ArticlesPreview.vue'
import contentCmsEnJson from '~/assets/content/page/home-page-en.json'
import contentCmsFrJson from '~/assets/content/page/page-acceuil-fr.json'
import type { PageContent } from '~/types/content'

const contentCmsEn = contentCmsEnJson as PageContent
const contentCmsFr = contentCmsFrJson as PageContent

const { locale } = useI18n()

const contentCms = computed<PageContent>(() =>
  locale.value === 'en' ? contentCmsEn : contentCmsFr
)
const hero = computed(() => contentCms.value.content_list[0] ?? {})
</script>
