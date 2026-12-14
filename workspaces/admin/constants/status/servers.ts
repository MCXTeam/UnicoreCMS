import { RconCommandStatus } from 'unicore-common/issuance'
import type { StatusMeta } from '~/types/ui'

export const SERVER_STATE = {
  up: { tone: 'done', label: 'admin.server_state_up' },
  down: { tone: 'error', label: 'admin.server_state_down' },
  unknown: { tone: 'off', label: 'admin.server_state_unknown' },
} as const satisfies Record<string, StatusMeta>

export const RCON_COMMAND_STATUS: Record<number, StatusMeta> = {
  [RconCommandStatus.Pending]: { tone: 'wait', label: 'admin.rcon_status_queued' },
  [RconCommandStatus.Processing]: { tone: 'progress', label: 'admin.rcon_status_processing' },
  [RconCommandStatus.Sent]: { tone: 'done', label: 'admin.rcon_status_sent' },
  [RconCommandStatus.Failed]: { tone: 'error', label: 'admin.rcon_status_failed' },
}
