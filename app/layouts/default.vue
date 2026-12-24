<template>
  <div class="flex flex-col min-h-screen overflow-hidden">
    <LayoutHeader />
    <Modal v-if="modalStore.getModalStatus" />
    <slot />
    <ClientOnly>
      <Cookie />
    </ClientOnly>
    <LayoutFooter />
  </div>
</template>

<script setup lang="ts">
import LayoutHeader from '~/components/layout/Header.vue'
import LayoutFooter from '~/components/layout/Footer.vue'
import Modal from '~/components/elements/Modal.vue'
import Cookie from '~/components/elements/Cookie.vue'
import metaSettings from '~/assets/site/settings/metasettings.json'
import { useModalStore } from '~/stores/modal'

const modalStore = useModalStore()
const { locale } = useI18n()
const i18nHead = useLocaleHead({ dir: true, lang: true, seo: true })

const structuredData = {
  '@context': 'http://schema.org',
  '@type': 'Internet',
}

const meta = computed(() => {
  const local = locale.value
  return local === 'en'
    ? {
        title: metaSettings.title,
        slogan: metaSettings.sloganEn,
        description: metaSettings.descriptionEn,
        author: metaSettings.author,
        keywords: metaSettings.keywordsEn,
        metaImage: metaSettings.metaImage,
      }
    : {
        title: metaSettings.title,
        slogan: metaSettings.sloganFr,
        description: metaSettings.descriptionFr,
        author: metaSettings.author,
        keywords: metaSettings.keywordsFr,
        metaImage: metaSettings.metaImage,
      }
})

useHead(() => ({
  title: `${meta.value.title} - ${meta.value.slogan}`,
  htmlAttrs: {
    ...(i18nHead.value.htmlAttrs || {}),
  },
  meta: [
    { charset: 'utf-8' },
    { name: 'viewport', content: 'width=device-width, initial-scale=1' },
    // FaceBook
    { name: 'og:image:width', content: '600' },
    { name: 'og:image:height', content: '600' },
    { name: 'og:site_name', content: meta.value.title },
    { name: 'og:type', content: 'website' },
    { property: 'og:type', content: 'website' },
    { property: 'og:title', content: meta.value.title },
    { property: 'og:description', content: meta.value.description },
    { property: 'og:image', content: meta.value.metaImage },
    { property: 'og:url', content: 'https://www.itraws.com' },
    // Twitter
    { name: 'twitter:title', content: meta.value.title },
    { name: 'twitter:description', content: meta.value.description },
    { name: 'twitter:image:src', content: meta.value.metaImage },
    { name: 'twitter:image', content: meta.value.metaImage },
    { name: 'twitter:site', content: 'https://www.itraws.com' },
    { name: 'twitter:card', content: 'summary_large_image' },
    { name: 'twitter:creator', content: '@itraws' },
    { key: 'description', name: 'description', content: meta.value.description },
    { name: 'author', content: meta.value.author },
    { name: 'keywords', content: meta.value.keywords },
    { name: 'robots', content: 'index, follow' },
    ...(i18nHead.value.meta || []),
  ],
  link: [
    { rel: 'icon', type: 'image/x-icon', href: '/favicon.ico' },
    {
      key: 'apple-touch-icon',
      rel: 'apple-touch-icon',
      sizes: '180x180',
      href: '/apple-touch-icon.png',
    },
    ...(i18nHead.value.link || []),
  ],
  script: [
    {
      type: 'application/ld+json',
      innerHTML: JSON.stringify(structuredData),
    },
  ],
}))
</script>
