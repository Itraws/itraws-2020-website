<template>
  <article
    class="blog-card hvr-float"
    :class="
      cardColor === 'white'
        ? 'blog-card--white'
        : cardColor === 'blue'
          ? 'blog-card--blue'
          : cardColor === 'black'
            ? 'blog-card--black'
            : 'blog-card--white'
    "
  >
    <div class="blog-card__header mg-bottom-3">
      <div class="blog-card__icon">
        <Icon
          :i-type="iType"
          :i-icon="iIcon"
          :i-color="iColor"
          :i-background="iBackground"
        />
      </div>
      <div class="blog-card__type">
        <slot name="postCategory" />
        <slot name="postTag" />
      </div>
    </div>
    <div class="blog-card__main">
      <slot name="postTitle" />
      <slot name="postExcerp" />
    </div>
    <div class="blog-card__footer mg-top-5">
      <slot name="postDate" />
      <NuxtLink :to="iLink">
        <Icon
          i-type="fas"
          i-icon="arrow-right"
          i-color="blue"
          i-background="true"
          class="hvr-bounce-in"
        />
      </NuxtLink>
    </div>
  </article>
</template>

<script setup lang="ts">
import Icon from '~/components/elements/Icon.vue'

withDefaults(
  defineProps<{
    cardColor?: string
    iType: string
    iIcon: string
    iColor: string
    iBackground: string
    iLink: string
  }>(),
  {
    cardColor: 'white',
  }
)
</script>
