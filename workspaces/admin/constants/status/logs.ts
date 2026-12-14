import type { AuditStatus } from 'unicore-common/audit'
import type { StatusMeta } from '~/types/ui'

export const LOG_STATUS_META = {
  success: { tone: 'done', label: 'audit.status.success' },
  failure: { tone: 'error', label: 'audit.status.failure' },
} as const satisfies Record<AuditStatus, StatusMeta>
