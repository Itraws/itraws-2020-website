<template>
  <article id="product-item" class="relative flex flex-col items-center p-6 bg-white rounded">
    <img v-if="!linkUrl" :src="imageUrl" :alt="altValue" class="product-logo p-1 -mt-1 mb-2" />
    <a v-else :href="linkUrl">
      <img :src="imageUrl" :alt="altValue" class="product-logo" />
    </a>
  </article>
</template>

<script setup lang="ts">
withDefaults(
  defineProps<{
    imageUrl?: string
    linkUrl?: string
    altValue: string
  }>(),
  {
    imageUrl: '',
    linkUrl: '',
  }
)
</script>
