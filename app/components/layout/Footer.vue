<template>
  <footer class="w-full z-30 md:bg-opacity-90 transition duration-300 ease-in-out false footer">
    <div class="max-w-6xl mx-auto px-5 sm:px-6 py-6 sm:py-12">
      <div class="flex items-center justify-between flex-wrap">
        <div class="flex-shrink mr-20">
          <ItrawsLogo :is-header="false" />
        </div>
        <nav class="flex flex-grow hidden sm:block">
          <ul class="flex flex-grow justify-start items-center">
            <li
              v-for="(social, index) in socialMedias"
              v-show="social.display"
              :key="index"
              class="footer-menu__item meta-typo"
            >
              <a :href="social.profileUrl" target="_blank" rel="noopener noreferrer" class="items-center">
                <Icon
                  i-type="fab"
                  :i-icon="social.socialMediaName.toLowerCase()"
                  i-color="white"
                  i-background="true"
                />
              </a>
            </li>
          </ul>
        </nav>
      </div>
      <small class="footer-copyright">
        {{ contentCms.copyright }} /
        <NuxtLink
          v-for="(link, index) in contentCms.menu.navigation_list"
          v-show="link.link_display"
          :key="index"
          :to="localePath(normalizePath(link.link_url ?? ''))"
        >{{ link.link_name }}</NuxtLink>
      </small>
    </div>
  </footer>
</template>

<script setup lang="ts">
import ItrawsLogo from '~/components/branding/Logo.vue'
import Icon from '~/components/elements/Icon.vue'
import socialMediaSetting from '~/assets/site/settings/socialmediasettings.json'
import uiSettings from '~/assets/site/uisettings.json'
import subNavigationEnJson from '~/assets/content/sub-navigation-en.json'
import subNavigationFrJson from '~/assets/content/sous-navigation-fr.json'
import type { NavigationContent } from '~/types/content'

const subNavigationEn = subNavigationEnJson as NavigationContent
const subNavigationFr = subNavigationFrJson as NavigationContent

const { locale } = useI18n()
const localePath = useLocalePath()

const socialMedias = socialMediaSetting.socialNetworks

const contentCms = computed(() => {
  return locale.value === 'en'
    ? { copyright: uiSettings.copyrightTextEn, menu: subNavigationEn }
    : { copyright: uiSettings.copyrightTextFr, menu: subNavigationFr }
})
</script>
