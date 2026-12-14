import type { PillTone } from '~/types/ui'

export const LOG_CLASS_TONE: Record<string, PillTone> = {
  access: 'info',
  finance: 'wait',
  admin: 'error',
  content: 'off',
}

export const LOG_PLAYER_SUGGESTIONS = 10
