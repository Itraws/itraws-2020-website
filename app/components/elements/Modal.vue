<template>
  <div class="modal">
    <div
      class="modal__container"
      :class="{
        'modal--success': getSuccess.isActive,
        'modal--danger': getError.isActive,
      }"
    >
      <span class="modal--label">{{
        !getError.isActive ? `${getSuccess.data.label}: ` : 'Error: '
      }}</span>
      <p class="modal--message">
        {{
          !getError.isActive ? getSuccess.data.message : getError.data.message
        }}
      </p>
    </div>
  </div>
</template>

<script setup lang="ts">
import { useModalStore } from '~/stores/modal'

const modalStore = useModalStore()

const getSuccess = computed(() => modalStore.getSuccess)
const getError = computed(() => modalStore.getError)
</script>
