import type { StatusMeta } from '~/types/ui'

export const PRODUCT_VISIBILITY = {
  visible: { tone: 'done', label: 'admin.product_visible' },
  hidden: { tone: 'off', label: 'admin.product_hidden' },
} as const satisfies Record<string, StatusMeta>
