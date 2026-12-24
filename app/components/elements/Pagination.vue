<template>
  <section class="pagination-section">
    <div class="pagination-section__inner">
      <div class="pagination">
        <button
          class="pagination__button"
          :class="getPreviousPage !== null ? 'pagination__button--active' : 'pagination__button--disabled'"
          @click="changePage(getPreviousPage)"
        >
          <Icon
            id="previous"
            alt="Previous"
            class="pagination__arrow previous"
            i-type="fas"
            i-icon="chevron-left"
            :i-color="getPreviousPage !== null ? 'blue' : 'black25'"
            i-background="false"
          />
        </button>
        <div class="pagination__list">
          <button
            v-for="page in getNumberOfPages"
            :key="page"
            :class="page == getCurrentPage ? 'active' : ''"
            class="pagination__list-item"
            role="button"
            @click="changePage(page)"
          >
            <span>{{ page }}</span>
          </button>
        </div>
        <button
          class="pagination__button"
          :class="getNextPage !== null ? 'pagination__button--active' : 'pagination__button--disabled'"
          @click="changePage(getNextPage)"
        >
          <Icon
            id="next"
            alt="Next"
            class="pagination__arrow next"
            i-type="fas"
            i-icon="chevron-right"
            :i-color="getNextPage !== null ? 'blue' : 'black25'"
            i-background="false"
          />
        </button>
      </div>
    </div>
  </section>
</template>

<script setup lang="ts">
import Icon from '~/components/elements/Icon.vue'
import { usePaginationStore } from '~/stores/pagination'

defineProps<{
  filterData?: string
}>()

const paginationStore = usePaginationStore()

const getCurrentPage = computed(() => paginationStore.getCurrentPage)
const getNumberOfPages = computed(() => paginationStore.getNumberOfPages)
const getNextPage = computed(() => paginationStore.getNextPage)
const getPreviousPage = computed(() => paginationStore.getPreviousPage)

const changePage = (page?: number | null) => {
  paginationStore.changePage(page)
}
</script>
