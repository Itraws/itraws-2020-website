import { createCn } from 'cn/config'

export const cn = createCn({
  extend: {
    classGroups: {
      rounded: [{ rounded: ['input', 'journal', 'card'] }],
      'max-w': [{ 'max-w': ['page'] }],
    },
  },
})
