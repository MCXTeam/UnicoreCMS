import type { PillTone } from '~/types/ui'

export const UPDATE_STATE_TONE: Record<string, PillTone> = {
  preparing: 'info',
  planned: 'info',
  needs_resolution: 'wait',
  verifying: 'info',
  ready: 'done',
  verification_failed: 'error',
  quiescing: 'info',
  backing_up: 'info',
  migrating: 'info',
  activating: 'info',
  checking: 'info',
  opening: 'info',
  completed: 'done',
  recovering: 'info',
  rolled_back: 'wait',
  recovery_required: 'error',
  cancelled: 'off',
  failed: 'error',
}

export const UPDATE_CHANGE_TONE = { resolved: 'off', pending: 'wait' } as const satisfies Record<string, PillTone>

export const SETUP_CHECK_TONE = { passed: 'done', failed: 'wait', checking: 'info' } as const satisfies Record<string, PillTone>
