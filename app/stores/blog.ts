import { defineStore } from 'pinia'
import {
  getPosts,
  getFeaturedPost as fetchFeaturedPostApi,
  getLatestPosts as fetchLatestPostsApi,
  type BlogPost,
} from '~/utils/posts'
import { usePaginationStore } from './pagination'

interface BlogState {
  blogPosts: BlogPost[]
  featuredPost: BlogPost[]
  lastestPosts: BlogPost[]
  activeFilterTab: string
  numberPerPage: number
  filteredPosts: BlogPost[]
}

export const useBlogStore = defineStore('blog', {
  state: (): BlogState => ({
    blogPosts: [],
    featuredPost: [],
    lastestPosts: [],
    activeFilterTab: 'all',
    numberPerPage: 6,
    filteredPosts: [],
  }),

  getters: {
    getAllPosts: (state) => state.blogPosts,
    getFeaturedPost: (state) => state.featuredPost[0],
    getLatestPosts: (state) => state.lastestPosts,
    getFilteredPosts: (state) => (search: string) => {
      const query = (search ?? '').toLowerCase()
      const tab = state.activeFilterTab.toLowerCase()

      return state.blogPosts.filter((post) => {
        const matchesSearch =
          query.length === 0 || post.title.toLowerCase().includes(query)
        const matchesTab =
          !tab ||
          tab === 'all' ||
          (post.tags[0]?.name ?? '').toLowerCase().includes(tab)
        return matchesSearch && matchesTab
      })
    },
    getActiveTab: (state) => state.activeFilterTab,
    getBlogPostsLength: (state) => state.blogPosts.length,
    getNumberPerPage: (state) => state.numberPerPage,
    getFilteredPostsV2: (state) => state.filteredPosts,
  },

  actions: {
    async fetchBlogPosts(currentPage = 1) {
      const { posts, meta } = await getPosts(currentPage, this.numberPerPage)
      this.blogPosts = posts
      usePaginationStore().setPagination(meta)
      await this.fetchFeaturedPost()
    },
    async fetchFeaturedPost() {
      this.featuredPost = await fetchFeaturedPostApi()
    },
    async fetchLatestPosts(n: number | string) {
      this.lastestPosts = await fetchLatestPostsApi(n)
    },
    setActiveTab(key: string) {
      this.activeFilterTab = key
    },
    setFilteredPosts(data: BlogPost[]) {
      this.filteredPosts = data
    },
  },
})
