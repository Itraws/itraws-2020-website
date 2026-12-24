<template>
  <div class="filter-section">
    <div class="filter-section__inner flex-wrap sm:flex-nowrap">
      <!-- filter cats -->
      <div class="filter-select">
        <ul class="filter-select__menu flex-wrap sm:flex-nowrap">
          <li
            v-for="key in searchKeys"
            :key="key"
            class="filter-select__item"
            :class="getActiveTab === key ? 'filter-select__item--active' : ''"
            @click="setActiveTab(key)"
          >
            {{ key }}
          </li>
        </ul>
      </div>
      <!-- search bar -->
      <div class="filter-search-bar py-4 sm:py-0 flex items-center">
        <label
          id="filter-search-label"
          class="filter-search-label"
          :class="searchInput.isFocused ? 'filter-search-label--focused' : 'filter-search-label--not-focused'"
          for="search"
        >Search</label>
        <input
          v-model="search"
          class="filter-search-input"
          name="search"
          role="button"
          type="text"
          @focus="onFocus"
          @blur="onBlur"
        />
        <Icon class="filter-search-icon" i-type="fas" i-icon="search" i-color="blue" i-background="true" />
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import Icon from '~/components/elements/Icon.vue'
import { useBlogStore } from '~/stores/blog'

const emit = defineEmits<{
  changeSearchInput: [value: string]
}>()

const blogStore = useBlogStore()
const search = ref('')
const searchInput = reactive({ isFocused: false })
const searchKeys = ['all', 'podcast', 'blog post', 'publication', 'news', 'open source']

const getActiveTab = computed(() => blogStore.getActiveTab)

watch(search, (value) => {
  emit('changeSearchInput', value)
})

const setActiveTab = (key: string) => {
  blogStore.setActiveTab(key)
}

const onFocus = (event: FocusEvent) => {
  const target = event.target as HTMLInputElement | null
  target?.select()
  searchInput.isFocused = true
}

const onBlur = () => {
  if (search.value.length <= 0) {
    searchInput.isFocused = false
  }
}
</script>
