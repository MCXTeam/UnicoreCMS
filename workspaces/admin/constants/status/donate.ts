import type { StatusMeta } from '~/types/ui'

export const DONATE_AVAILABILITY = {
  visible: { tone: 'done', label: 'admin.donate_status_visible' },
  hidden: { tone: 'off', label: 'admin.donate_status_hidden' },
  manual: { tone: 'wait', label: 'admin.donate_status_manual' },
} as const satisfies Record<string, StatusMeta>

export const availabilityOf = (row: { hidden?: boolean; purchasable?: boolean }) =>
  DONATE_AVAILABILITY[row.hidden ? 'hidden' : row.purchasable === false ? 'manual' : 'visible']
