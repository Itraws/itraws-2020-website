<template>
  <main class="flex-grow">
    <section class="relative max-w-6xl mx-auto px-5 sm:px-6">
      <HeaderHero :hero-headline="hero.headline" :hero-text="hero.text" />
    </section>
    <!-- About us -->
    <section class="relative section--white-smoke">
      <div class="max-w-6xl mx-auto px-5 sm:px-6">
        <div class="py-12 sm:py-20">
          <!-- block 1 -->
          <div id="block-1" class="md:grid md:grid-cols-12 md:gap-6">
            <div class="max-w-xl md:max-w-none md:w-full mx-auto md:col-span-4 lg:col-span-4">
              <div class="md:pr-4 lg:pr-12 xl:pr-16 mb-8">
                <h2 class="text-ocean-blue font-bold h2 mb-3">
                  {{ story.headline }}
                </h2>
              </div>
            </div>
            <div class="max-w-xl md:max-w-none md:w-full mx-auto md:col-span-8 lg:col-span-8 mb-6 md:mb-0 md:order-1">
              <div class="mb-8">
                <p class="text-persian-blue font-medium text-xl">
                  {{ story.text }}
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
    <section class="relative">
      <div class="max-w-6xl mx-auto px-5 sm:px-6">
        <div class="py-12 sm:py-20">
          <!-- Products heading -->
          <div id="products-heading" class="max-w-3xl mx-auto text-center pb-12 md:pb-16">
            <h2 class="h2 text-persian-blue font-semibold mb-4 capitalize">
              {{ productsHeading.headline }}
            </h2>
            <p class="text-xl text-gray-600">
              {{ productsHeading.text }}
            </p>
          </div>
          <!-- Products list -->
          <div
            class="max-w-sm mx-auto grid gap-6 md:grid-cols-2 lg:grid-cols-3 items-center md:max-w-2xl lg:max-w-none">
            <!-- product -->
            <ProductItem
              v-for="(product, index) in productItems"
              v-show="product.image_display"
              :key="index"
              :image-url="product.image_url ?? ''"
              :link-url="product.link_url ?? ''"
              :alt-value="product.alt_text ?? ''"
            />
            <!-- product end -->
          </div>
        </div>
      </div>
    </section>
    <section class="relative articles-preview">
      <LayoutArticlesPreview />
    </section>
  </main>
</template>

<script setup lang="ts">
import HeaderHero from '~/components/layout/HeaderHero.vue'
import ProductItem from '~/components/elements/ProductItem.vue'
import LayoutArticlesPreview from '~/components/layout/ArticlesPreview.vue'
import contentCmsEnJson from '~/assets/content/page/about-en.json'
import contentCmsFrJson from '~/assets/content/page/apropos-fr.json'
import productsEnJson from '~/assets/content/page/our-products-en.json'
import productsFrJson from '~/assets/content/page/nos-produits-fr.json'
import type { PageContent } from '~/types/content'

const contentCmsEn = contentCmsEnJson as PageContent
const contentCmsFr = contentCmsFrJson as PageContent
const productsEn = productsEnJson as PageContent
const productsFr = productsFrJson as PageContent

const { locale } = useI18n()

const contentCms = computed<PageContent>(() =>
  locale.value === 'en' ? contentCmsEn : contentCmsFr
)
const productsCms = computed<PageContent>(() =>
  locale.value === 'en' ? productsEn : productsFr
)

const hero = computed(() => contentCms.value.content_list[0] ?? {})
const story = computed(() => contentCms.value.content_list[1] ?? {})
const productsHeading = computed(() => productsCms.value.content_list[0] ?? {})
const productItems = computed(() => productsCms.value.content_list[1]?.products ?? [])
</script>
