export const UPDATE_EDITABLE_STATES: readonly string[] = ['planned', 'ready', 'needs_resolution', 'verification_failed']

export const UPDATE_FINISHED_STATES: readonly string[] = ['completed', 'rolled_back', 'cancelled', 'failed']

export const UPDATE_PENDING_JOB_STATES: readonly string[] = ['queued', 'running']

export const SETUP_WORKING_STATES: readonly string[] = ['connecting', 'preparing', 'starting']

export const UPDATE_DIFF_KEYS = ['base', 'local', 'target'] as const

export const UPDATE_POLL_ACTIVE_MS = 1000

export const UPDATE_POLL_IDLE_MS = 5000

export const SETUP_POLL_MS = 3000

export const SETUP_RESTART_POLL_MS = 5000

export const PTERODACTYL_ERROR_PREFIX = 'updates.error.pterodactyl_'

export const PERM_UPDATES_PREPARE = 'panel.updates.prepare'

export const PERM_UPDATES_APPLY = 'panel.updates.apply'

export const PERM_UPDATES_RECOVER = 'panel.updates.recover'

export const PERM_UPDATES_SETUP = 'panel.updates.setup'

export const OPERATION_KEY_SEPARATOR = '|'
