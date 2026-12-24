import { defineStore } from 'pinia'
import type { BlogPagination } from '~/utils/posts'
import { useBlogStore } from './blog'

interface PaginationState {
  meta: Partial<BlogPagination>
}

export const usePaginationStore = defineStore('pagination', {
  state: (): PaginationState => ({
    meta: {},
  }),

  getters: {
    getPagination: (state) => state.meta,
    getNextPage: (state) => state.meta.next ?? null,
    getCurrentPage: (state) => state.meta.page ?? 1,
    getNumberOfPages: (state) => state.meta.pages ?? 0,
    getPreviousPage: (state) => state.meta.prev ?? null,
    getTotalPostsNumber: (state) => state.meta.total ?? 0,
  },

  actions: {
    setPagination(pagination: Partial<BlogPagination>) {
      this.meta = pagination
    },
    changePage(number?: number | null) {
      const page = typeof number === 'number' ? number : this.getCurrentPage
      if (typeof page === 'number') {
        useBlogStore().fetchBlogPosts(page)
        this.meta.page = page
      }
    },
  },
})
