<template>
  <form
    name="subscription-form"
    class="newsletter"
    @submit.prevent="handleSubmit"
  >
    <input
      v-model="newsletterFname"
      class="newsletter__input"
      :placeholder="contentCms.name"
      type="text"
      name="name"
      required
    />
    <input
      v-model="newsletterEmail"
      class="newsletter__input"
      :placeholder="contentCms.email"
      type="email"
      name="email"
      required
    />
    <ButtonComponent
      type="submit"
      value="Subscribe"
      name="subscribe"
      :button-value="value"
      button-type="button"
      button-color="coconut"
    />
  </form>
</template>

<script setup lang="ts">
import ButtonComponent from '~/components/elements/ButtonComponent.vue'
import { useModalStore } from '~/stores/modal'

withDefaults(
  defineProps<{
    value?: string
  }>(),
  {
    value: '',
  }
)

const { locale } = useI18n()
const modalStore = useModalStore()

const newsletterFname = ref('')
const newsletterEmail = ref('')

const contentCms = computed(() => {
  return locale.value === 'en'
    ? { name: 'Enter your Name', email: 'Enter Your Email...' }
    : { name: 'Entrez votre nom', email: 'Entrez votre E-mail' }
})

const handleSubmit = async () => {
  try {
    const response = await fetch('/api/subscribe', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name: newsletterFname.value,
        email: newsletterEmail.value,
      }),
    })

    if (!response.ok) {
      const data = await response.json().catch(() => ({}))
      throw { message: data.statusMessage || data.message || 'Subscription failed' }
    }

    modalStore.setSuccess({
      label: 'Newsletter',
      message: 'Thank you for subscribing.',
      fdata: 'submitted',
    })
    newsletterFname.value = ''
    newsletterEmail.value = ''
  } catch (error) {
    modalStore.setError(error)
  }
}
</script>
