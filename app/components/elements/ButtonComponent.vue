<template>
  <button
    v-if="buttonType === 'button'"
    :type="buttonType"
    class="button hvr-grow"
    :class="`button--${buttonColor}`"
  >
    {{ buttonValue }}
  </button>
  <NuxtLink
    v-else
    :to="buttonTo"
    class="button hvr-grow"
    :class="`button--${buttonColor}`"
  >
    {{ buttonValue }}
  </NuxtLink>
</template>

<script setup lang="ts">
withDefaults(
  defineProps<{
    buttonValue?: string
    buttonTo?: string
    buttonType?: string
    buttonColor?: string
  }>(),
  {
    buttonValue: '',
    buttonTo: '',
    buttonType: '',
    buttonColor: '',
  }
)
</script>
