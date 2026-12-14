import type { PaymentStatus } from 'unicore-common/payments'
import type { StatusMeta } from '~/types/ui'

export const PAYMENT_STATUS_META = {
  waiting: { tone: 'wait', label: 'admin.payments_status_waiting' },
  paid: { tone: 'done', label: 'admin.payments_status_paid' },
} as const satisfies Record<PaymentStatus, StatusMeta>

export const GATEWAY_STATUS_META = {
  enabled: { tone: 'done', label: 'admin.payment_enabled' },
  disabled: { tone: 'off', label: 'admin.payment_disabled' },
} as const satisfies Record<string, StatusMeta>
