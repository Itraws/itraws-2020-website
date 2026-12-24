<template>
  <div class="max-w-6xl mx-auto px-5 sm:px-6">
    <div class="post-meta-section__inner flex-wrap sm:flex-nowrap">
      <div class="post-meta-social">
        <span class="meta-typo text-semibold mg-right-6">share</span>

        <a
          v-for="network in networks"
          :key="network"
          :href="shareUrls[network]"
          target="_blank"
          rel="noopener noreferrer"
          class="post-meta-share-link"
          style="cursor: pointer"
        >
          <Icon
            class="filter-search-icon"
            i-type="fab"
            :i-icon="network"
            i-color="white"
            i-background="true"
          />
        </a>
      </div>
      <div class="post-meta-authors">
        <span class="meta-typo text-semibold mg-right-6">
          {{ authors.length > 1 ? 'authors' : 'author' }}
        </span>
        <div v-for="author in authors" :key="author.id" class="post-meta-author__card">
          <div class="post-meta-author__card__bubble">
            <span class="text-semibold">{{ authorNameAbbreviation(author.name) }}</span>
          </div>
          <small class="text-capitalize mg-left-1 text-rich-black-75 text-semibold">{{ author.name }}</small>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import Icon from '~/components/elements/Icon.vue'
import type { BlogAuthor } from '~/utils/posts'

const props = defineProps<{
  authors: BlogAuthor[]
  postUrl: string
  postTitle: string
  postDescription: string
  postHashTag: string
}>()

const networks = ['facebook', 'twitter', 'linkedin'] as const
type ShareNetwork = (typeof networks)[number]

const shareUrls = computed<Record<ShareNetwork, string>>(() => {
  const url = encodeURIComponent(props.postUrl)
  const title = encodeURIComponent(props.postTitle)
  const description = encodeURIComponent(props.postDescription)
  return {
    facebook: `https://www.facebook.com/sharer/sharer.php?u=${url}`,
    twitter: `https://twitter.com/intent/tweet?url=${url}&text=${title}&hashtags=${encodeURIComponent(props.postHashTag)}`,
    linkedin: `https://www.linkedin.com/sharing/share-offsite/?url=${url}&title=${title}&summary=${description}`,
  }
})

const authorNameAbbreviation = (name: string) => {
  const [first = '', second = ''] = name.trim().split(' ')
  if (second) {
    return first.charAt(0) + second.charAt(0)
  }
  return first.charAt(0)
}
</script>
