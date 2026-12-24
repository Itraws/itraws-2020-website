<template>
  <div class="w-full py-20 sm:py-32 flex flex-col justify-center">
    <span class="pattern pattern--circle-alt overflow-hidden" />
    <div class="flex justify-start">
      <div class="w-full max-wd-lg">
        <!-- headline/title -->
        <h4 class="mb-2 text-rich-black font-medium capitalize">
          featured
        </h4>
        <h2 class="font-bold capitalize">
          <NuxtLink
            v-if="featuredPost.slug"
            :to="localePath(`/blog/${featuredPost.slug}`)"
            class="flex items-center justify-start py-2"
          >
            <p class="mr-5">{{ featuredPost.title }}</p>
            <Icon
              class="invisible sm:visible hvr-forward"
              i-type="fas"
              i-icon="arrow-right"
              i-color="blue"
              i-background="true"
            />
          </NuxtLink>
        </h2>
        <!-- excerpt -->
        <p class="hero__text text-lg font-normal blog-hero-excerp">
          {{ featuredPost.excerpt }}
        </p>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import Icon from '~/components/elements/Icon.vue'

withDefaults(
  defineProps<{
    featuredPost?: { slug: string; title: string; excerpt: string }
  }>(),
  {
    featuredPost: () => ({ slug: '', title: '', excerpt: '' }),
  }
)

const localePath = useLocalePath()
</script>
