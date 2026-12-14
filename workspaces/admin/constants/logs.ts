import type { PillTone } from '~/types/ui'

export const LOG_CLASS_TONE: Record<string, PillTone> = {
  access: 'info',
  finance: 'wait',
  admin: 'error',
  content: 'off',
}

export const LOG_STATUSES = ['success', 'failure'] as const

export const LOG_STATUS_TONE: Record<(typeof LOG_STATUSES)[number], PillTone> = {
  success: 'done',
  failure: 'error',
}

export const LOG_PLAYER_SUGGESTIONS = 10
