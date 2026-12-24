import { defineStore } from 'pinia'

interface ModalMessage {
  isActive: boolean
  data: any
}

interface ModalState {
  display: boolean
  error: ModalMessage
  success: ModalMessage
}

export const useModalStore = defineStore('modal', {
  state: (): ModalState => ({
    display: false,
    error: {
      isActive: false,
      data: {},
    },
    success: {
      isActive: false,
      data: {},
    },
  }),

  getters: {
    getModalStatus: (state) => state.display,
    getError: (state) => state.error,
    getSuccess: (state) => state.success,
  },

  actions: {
    setError(error: any) {
      this.error.isActive = true
      this.error.data = error
      this.display = true
    },
    setSuccess(message: any) {
      this.success.isActive = true
      this.success.data = message
      this.display = true
    },
  },
})
