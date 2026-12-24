<template>
  <section v-if="isOpen" class="flex flex-col fixed z-30 bottom-0 itrw-cookie w-full">
    <div class="max-w-6xl mx-auto p-5 sm:px-6">
      <div class="flex flex-wrap items-center justify-between h-auto md:h-20">
        <div class="flex-initial max-w-md cookie__message">
          <small class="text-white">{{ uiCookieContent.message }}</small>
        </div>
        <div class="flex items-center justify-center flex-auto mt-2 md:mt-0">
          <ButtonComponent
            :button-value="uiCookieContent.acceptLabel"
            button-type="button"
            button-color="coconut"
            @click="accept"
          />
          <ButtonComponent
            :button-to="localePath(normalizePath(privacyLink.link_url ?? ''))"
            :button-value="uiCookieContent.label"
            button-type="link"
            button-color="richblack"
            class="mg-left-3"
          />
        </div>
      </div>
    </div>
  </section>
</template>

<script setup lang="ts">
import ButtonComponent from '~/components/elements/ButtonComponent.vue'
import subNavigationEnJson from '~/assets/content/sub-navigation-en.json'
import subNavigationFrJson from '~/assets/content/sous-navigation-fr.json'
import uiSettings from '~/assets/site/uisettings.json'
import type { NavigationContent } from '~/types/content'

const subNavigationEn = subNavigationEnJson as NavigationContent
const subNavigationFr = subNavigationFrJson as NavigationContent

const { locale } = useI18n()
const localePath = useLocalePath()
const isOpen = ref(false)

onMounted(() => {
  isOpen.value = localStorage.getItem('GDPR:accepted') !== 'true'
})

const privacyLink = computed(() => {
  const navigation = locale.value === 'en' ? subNavigationEn : subNavigationFr
  return navigation.navigation_list[0] ?? {}
})

const uiCookieContent = computed(() => {
  return locale.value === 'en'
    ? {
        message: uiSettings.cookieMessageEn,
        label: uiSettings.cookieLabelEn,
        acceptLabel: uiSettings.cookieAcceptLabelEn,
      }
    : {
        message: uiSettings.cookieMessageFr,
        label: uiSettings.cookieLabelFr,
        acceptLabel: uiSettings.cookieAcceptLabelFr,
      }
})

const accept = () => {
  isOpen.value = false
  localStorage.setItem('GDPR:accepted', 'true')
}
</script>
