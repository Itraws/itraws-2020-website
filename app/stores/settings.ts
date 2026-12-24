import { defineStore } from 'pinia'
import uiSettings from '~/assets/site/uisettings.json'

interface SiteMetaSettings {
  description: string
  keywords: string[]
}

interface PageSettings {
  title: string
  slogan: string
  meta: SiteMetaSettings
  uiSettings: Record<string, any>
}

export const useSettingsStore = defineStore('settings', {
  state: (): PageSettings => ({
    title: '',
    slogan: '',
    meta: {
      description: '',
      keywords: [],
    },
    uiSettings: {},
  }),

  getters: {
    getTitle: (state) => state.title,
    getSlogan: (state) => state.slogan,
    getMeta: (state) => state.meta,
    getMetaDescription: (state) => state.meta.description,
    getMetaKeywords: (state) => state.meta.keywords,
    getUiSettings: (state) => state.uiSettings,
  },

  actions: {
    fetchSiteSetting() {
      this.uiSettings = uiSettings
    },
  },
})
