import { createCn } from 'cn/config'

export const cn = createCn({
  extend: {
    classGroups: {
      rounded: [{ rounded: ['input', 'journal', 'card'] }],
      'max-w': [{ 'max-w': ['page'] }],
      'font-size': [
        {
          text: [
            'body',
            'lead',
            'large',
            'small',
            'caption',
            'label',
            'data',
            'footer',
            'h1',
            'h1-sm',
            'h2',
            'h2-sm',
            'h3',
            'h3-sm',
            'h4',
            'h4-sm',
            'h5',
            'h5-sm',
            'h6',
            'h6-sm',
          ],
        },
      ],
    },
  },
})
