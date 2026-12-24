import { usePageAnimationStore } from '~/stores/pageAnimation'
import { useModalStore } from '~/stores/modal'

export default defineNuxtRouteMiddleware((to) => {
  const pageAnimation = usePageAnimationStore()
  const modal = useModalStore()

  try {
    pageAnimation.updatePage(to.name)
  } catch (err) {
    modal.setError(err)
  }
})
