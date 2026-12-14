import type { StatusMeta } from '~/types/ui'

export const PUNISHMENT_STATUS = {
  ACTIVE: { tone: 'active', label: 'cabinet.punishment_status_ACTIVE' },
  REVOKED: { tone: 'off', label: 'cabinet.punishment_status_REVOKED' },
  EXPIRED: { tone: 'off', label: 'cabinet.punishment_status_EXPIRED' },
  COMPLETED: { tone: 'done', label: 'cabinet.punishment_status_COMPLETED' },
} as const satisfies Record<string, StatusMeta>

export const DELIVERY_STATUS = {
  PENDING: { tone: 'wait', label: 'punishments.delivery_PENDING' },
  APPLIED: { tone: 'done', label: 'punishments.delivery_APPLIED' },
  ABSENT: { tone: 'off', label: 'punishments.delivery_ABSENT' },
  WAIT_OBSERVATION: { tone: 'wait', label: 'punishments.delivery_WAIT_OBSERVATION' },
  UNKNOWN: { tone: 'wait', label: 'punishments.delivery_UNKNOWN' },
  FAILED: { tone: 'error', label: 'punishments.delivery_FAILED' },
  UNSUPPORTED: { tone: 'error', label: 'punishments.delivery_UNSUPPORTED' },
  CONFLICT: { tone: 'error', label: 'punishments.delivery_CONFLICT' },
  CANCELLED: { tone: 'off', label: 'punishments.delivery_CANCELLED' },
} as const satisfies Record<string, StatusMeta>

export const PURCHASE_STATUS = {
  RESERVED: { tone: 'wait', label: 'punishments.purchase_RESERVED' },
  REVIEW: { tone: 'error', label: 'punishments.purchase_REVIEW' },
  COMPLETED: { tone: 'done', label: 'punishments.purchase_COMPLETED' },
  REFUNDED: { tone: 'off', label: 'punishments.purchase_REFUNDED' },
} as const satisfies Record<string, StatusMeta>
