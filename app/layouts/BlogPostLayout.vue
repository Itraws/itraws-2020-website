<template>
  <div class="body">
    <LayoutHeader />
    <slot />
  </div>
</template>

<script setup lang="ts">
import LayoutHeader from '~/components/layout/Header.vue'
</script>
