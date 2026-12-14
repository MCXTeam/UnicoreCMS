export type HardwareBanStatus = 'ACTIVE' | 'REVOKED' | 'EXPIRED'

export interface HardwareBan {
  id: string
  reason: string
  status: HardwareBanStatus
  issuedAt: string
  expiresAt: string | null
  revokedAt?: string | null
  revokeReason?: string | null
  actorUuid?: string | null
  actorName?: string | null
  revokedByUuid?: string | null
  revokedByName?: string | null
}

export interface HardwareInfo {
  totalMemory?: number | null
  physicalProcessors?: number | null
  logicalProcessors?: number | null
  processorMaxFreq?: number | null
  graphicCard?: string | null
  bitness?: string | number | null
  hwDiskId?: string | null
  baseboardSerialNumber?: string | null
}

export interface HardwareDevice {
  id: string
  revision: number
  firstSeenAt: string
  lastSeenAt: string
  info: HardwareInfo
  users: { uuid: string; username: string }[]
  activeBan: HardwareBan | null
  canBan: boolean
  canRevoke: boolean
  history: HardwareBan[]
}

export type HardwareDialog = 'ban' | 'revoke'
