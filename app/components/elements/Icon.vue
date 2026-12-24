<template>
  <div
    class="icon"
    :class="`icon--${iColor} ${iBackground === 'true' ? `icon--bg--` + iColor : 'icon--bg--transparent'}`"
  >
    <font-awesome-icon v-if="definition" :icon="definition" />
  </div>
</template>

<script setup lang="ts">
import type { IconDefinition } from '@fortawesome/fontawesome-svg-core'
import {
  faArrowRight,
  faChevronLeft,
  faChevronRight,
  faFileAlt,
  faFileCode,
  faGlobeAfrica,
  faNewspaper,
  faPodcast,
  faSearch,
} from '@fortawesome/free-solid-svg-icons'
import {
  faFacebook,
  faGithub,
  faLinkedin,
  faTwitter,
  faYoutube,
} from '@fortawesome/free-brands-svg-icons'

const icons: Record<string, Record<string, IconDefinition>> = {
  fas: {
    'arrow-right': faArrowRight,
    'chevron-left': faChevronLeft,
    'chevron-right': faChevronRight,
    'file-alt': faFileAlt,
    'file-code': faFileCode,
    'globe-africa': faGlobeAfrica,
    newspaper: faNewspaper,
    podcast: faPodcast,
    search: faSearch,
  },
  fab: {
    facebook: faFacebook,
    github: faGithub,
    linkedin: faLinkedin,
    twitter: faTwitter,
    youtube: faYoutube,
  },
}

const props = defineProps<{
  iType: string
  iIcon: string
  iColor: string
  iBackground: string
}>()

const definition = computed(() => icons[props.iType]?.[props.iIcon] ?? null)
</script>
