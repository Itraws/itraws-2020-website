<template>
  <header
    class="fixed w-full z-30 md:bg-opacity-90 transition duration-300 ease-in-out false"
    :class="{ header__scroll: scrollPosition > 50 }"
  >
    <div class="max-w-6xl mx-auto px-5 sm:px-6">
      <div class="flex items-center justify-between h-auto">
        <div class="flex-shrink-0 mr-4">
          <ItrawsLogo
            :is-header="true"
            :white-logo="isBlogPostPage && scrollPosition < 50 ? 'true' : 'false'"
          />
        </div>
        <!-- tablet/desktop -->
        <nav class="flex flex-grow hidden sm:block">
          <ul class="flex flex-grow justify-end flex-wrap items-center">
            <li
              v-for="(link, index) in navigation.navigation_list"
              v-show="link.link_display"
              :key="index"
              class="itrw-nav--item"
            >
              <NuxtLink
                :to="localePath(normalizePath(link.link_url ?? ''))"
                class="px-5 py-3 items-center transition duration-150 ease-in-out capitalize font-semibold"
                :class="{ 'itrw-nav--item--blogpost': isBlogPostPage && scrollPosition < 50 }"
              >{{ link.link_name }}</NuxtLink>
            </li>
            <li v-for="locale in availableLocales" :key="locale.code" class="itrw-nav--item">
              <NuxtLink
                :to="switchLocalePath(locale.code)"
                class="flex px-5 py-3 items-center transition duration-150 ease-in-out capitalize font-semibold"
                :class="{ 'itrw-nav--item--blogpost': isBlogPostPage && scrollPosition < 50 }"
              >
                <Icon
                  i-type="fas"
                  i-icon="globe-africa"
                  i-color="blue"
                  i-background="false"
                  class="mg-right-1"
                />
                {{ locale.name }}
              </NuxtLink>
            </li>
          </ul>
        </nav>
        <nav class="flex flex-grow sm:hidden h-20">
          <div class="flex flex-grow justify-end flex-wrap items-center header-menu--mobile">
            <div class="menu-hamburger" @click="hamburgerClickedActive">
              <div
                class="menu-hamburger--bar"
                :class="{
                  'menu-hamburger--bar--clicked': hamburger,
                  'menu-hamburger--bar--white': isBlogPostPage && scrollPosition < 50,
                  'menu-hamburger--bar--black': !isBlogPostPage || scrollPosition > 50,
                }"
              />
            </div>
          </div>
        </nav>
      </div>
    </div>
    <!-- mobile below -->
    <div :class="hamburger ? 'mobile-menu scale-in-ver-top' : 'hidden transition duration-150 scale-in-ver-top'">
      <ul class="mobile-menu__list">
        <li
          v-for="(link, index) in navigation.navigation_list"
          v-show="link.link_display"
          :key="index"
          class="mobile-menu__list__item"
        >
          <NuxtLink :to="localePath(normalizePath(link.link_url ?? ''))" @click="hamburgerClickedActive">
            {{ link.link_name }}
          </NuxtLink>
        </li>
        <li
          v-for="locale in availableLocales"
          :key="locale.code"
          class="mobile-menu__list__item mobile-menu__list__item--bgblue"
        >
          <NuxtLink :to="switchLocalePath(locale.code)" class="mobile-menu__lang" @click="hamburgerClickedActive">
            <Icon
              i-type="fas"
              i-icon="globe-africa"
              i-color="white"
              i-background="false"
              class="mg-right-1"
            />
            {{ locale.name }}
          </NuxtLink>
        </li>
      </ul>
      <div class="mobile-menu__sub">
        <ul class="mobile-menu__sub__list">
          <li
            v-for="(link, index) in subNavigation.navigation_list"
            v-show="link.link_display"
            :key="index"
            class="mobile-menu__sub__list__item"
          >
            <NuxtLink :to="localePath(normalizePath(link.link_url ?? ''))" @click="hamburgerClickedActive">
              {{ link.link_name }}
            </NuxtLink>
          </li>
        </ul>
        <div class="mobile-menu__sub__social">
          <a
            v-for="(social, index) in socialMedias"
            v-show="social.display"
            :key="index"
            :href="social.profileUrl"
            target="_blank"
            rel="noopener noreferrer"
          >
            <Icon
              i-type="fab"
              :i-icon="social.socialMediaName.toLowerCase()"
              i-color="blue"
              i-background="true"
            />
          </a>
        </div>
      </div>
    </div>
  </header>
</template>

<script setup lang="ts">
import ItrawsLogo from '~/components/branding/Logo.vue'
import Icon from '~/components/elements/Icon.vue'
import socialMediaSetting from '~/assets/site/settings/socialmediasettings.json'
import contentCmsEnJson from '~/assets/content/navigation-en.json'
import contentCmsFrJson from '~/assets/content/navigation-fr.json'
import subNavigationEnJson from '~/assets/content/sub-navigation-en.json'
import subNavigationFrJson from '~/assets/content/sous-navigation-fr.json'
import type { NavigationContent } from '~/types/content'

type AppLocaleCode = 'en' | 'fr'

const contentCmsEn = contentCmsEnJson as NavigationContent
const contentCmsFr = contentCmsFrJson as NavigationContent
const subNavigationEn = subNavigationEnJson as NavigationContent
const subNavigationFr = subNavigationFrJson as NavigationContent

const { locale, locales } = useI18n()
const localePath = useLocalePath()
const switchLocalePath = useSwitchLocalePath()
const route = useRoute()

const hamburger = ref(false)
const scrollPosition = ref(0)
const socialMedias = socialMediaSetting.socialNetworks

const availableLocales = computed(() =>
  (locales.value as Array<{ code: string; name: string }>)
    .filter((item) => item.code !== locale.value)
    .map((item) => ({ code: item.code as AppLocaleCode, name: item.name }))
)
const navigation = computed<NavigationContent>(() =>
  locale.value === 'en' ? contentCmsEn : contentCmsFr
)
const subNavigation = computed<NavigationContent>(() =>
  locale.value === 'en' ? subNavigationEn : subNavigationFr
)
const isBlogPostPage = computed(() => String(route.name ?? '').startsWith('blog-slug'))

const onScroll = () => {
  scrollPosition.value = window.scrollY
}

onMounted(() => {
  window.addEventListener('scroll', onScroll)
})

onBeforeUnmount(() => {
  window.removeEventListener('scroll', onScroll)
})

const hamburgerClickedActive = () => {
  hamburger.value = !hamburger.value
}
</script>
