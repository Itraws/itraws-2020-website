import { defineStore } from 'pinia'

export const usePageAnimationStore = defineStore('pageAnimation', {
  state: () => ({
    page: 'index',
  }),

  actions: {
    updatePage(pageName: string | symbol | null | undefined) {
      this.page = String(pageName ?? '')
    },
  },
})
