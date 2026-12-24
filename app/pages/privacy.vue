<template>
  <main class="flex-grow">
    <section class="relative max-w-6xl mx-auto px-5 sm:px-6">
      <HeaderHero :hero-headline="hero.headline" :hero-text="hero.text" />
    </section>
    <section class="relative policy-page">
      <div class="max-w-6xl mx-auto px-5 sm:px-6">
        <div class="py-12 sm:py-20">
          <div class="blog-container">
            <article class="blog-post">
              <MDCRenderer v-if="ast" :body="ast.body" :data="ast.data" />
            </article>
          </div>
        </div>
      </div>
    </section>
    <section class="relative articles-preview">
      <ArticlesPreview />
    </section>
  </main>
</template>

<script setup lang="ts">
import { parseMarkdown } from '@nuxtjs/mdc/runtime'
import HeaderHero from '~/components/layout/HeaderHero.vue'
import ArticlesPreview from '~/components/layout/ArticlesPreview.vue'
import contentCmsEnJson from '~/assets/content/page/privacy-policy-en.json'
import contentCmsFrJson from '~/assets/content/page/politique-de-confidentialité-fr.json'
import type { PageContent } from '~/types/content'

const contentCmsEn = contentCmsEnJson as PageContent
const contentCmsFr = contentCmsFrJson as PageContent

const { locale } = useI18n()
const route = useRoute()

const contentCms = computed<PageContent>(() =>
  locale.value === 'en' ? contentCmsEn : contentCmsFr
)
const hero = computed(() => contentCms.value.content_list[0] ?? {})
const markdown = computed(() => contentCms.value.content_markdown ?? '')

const { data: ast } = await useAsyncData(
  `privacy-markdown-${route.path}`,
  () => parseMarkdown(markdown.value, { highlight: false }),
  { watch: [locale] }
)
</script>
