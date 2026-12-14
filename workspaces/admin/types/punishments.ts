import type { PunishmentPage, PunishmentView } from 'unicore-common'

export type { PunishmentPage, PunishmentView }

export type PunishmentRequestMethod = 'get' | 'post' | 'put' | 'patch'

export interface PunishmentScopeLike {
  type: string
  name?: string | null
  providerId?: string
  nativeNetworkId?: string
}

export interface PunishmentScope extends PunishmentScopeLike {
  id: string | null
  name: string
  issue: boolean
  read: boolean
  issueKinds: string[]
  timedKinds: string[]
  permanentKinds: string[]
}

export interface PunishmentCapabilities {
  issueKinds: string[]
  revokeKinds: string[]
  timedKinds?: string[]
  permanentKinds?: string[]
}

export interface PunishmentProvider {
  id: string
  streamId: string
  providerId: string
  version: string
  mode: string
  capabilities: PunishmentCapabilities
}

export interface PunishmentInstance {
  id: string
  serverId: string
  instanceId: string
  displayName: string | null
  serverInstanceId: string | null
  retired: boolean
  canEdit: boolean
}

export interface PunishmentGroupMember {
  streamId: string
  providerId: string
  primaryKinds: string[]
}

export interface PunishmentUnbanRule {
  enabled: boolean | null
  price: number | null
}

export interface PunishmentGroup {
  id: string
  name: string
  kinds: string[]
  enabled: boolean
  revision: number
  members: PunishmentGroupMember[]
  unban: PunishmentUnbanRule
}

export interface PunishmentServer {
  id: string
  name: string
}

export interface PunishmentServerInstance {
  id: string
  serverId: string
  name: string | null
  host: string
  port: number
}

export interface PunishmentSettings {
  gameUnbanEnabled: boolean
  gameUnbanPrice: number
  servers?: Record<string, PunishmentUnbanRule>
}

export interface PunishmentOptions {
  groups: PunishmentGroup[]
  instances: PunishmentInstance[]
  providers: PunishmentProvider[]
  servers: PunishmentServer[]
  serverInstances: PunishmentServerInstance[]
  scopes: PunishmentScope[]
  canManageGroups?: boolean
  canManageSettings?: boolean
  settings?: PunishmentSettings | null
}

export interface PunishmentBinding {
  id: string
  streamId: string
  providerId: string
  status: string
  detail?: string | null
  revokeCommandId?: string | null
}

export interface PunishmentAuditEntry {
  id?: string
  createdAt: string
  action: string
  actorUuid: string | null
  detail?: { reason?: string } | null
}

export interface PunishmentDetails {
  bindings: PunishmentBinding[]
  audit: PunishmentAuditEntry[]
}

export interface PunishmentPurchaseRow {
  id: string
  createdAt: string
  buyerName: string | null
  buyerUuid: string
  amount: number
  status: string
  resolution: string | null
  snapshot: { reason: string }
}

export interface PunishmentPurchasePage {
  data: PunishmentPurchaseRow[]
  meta: { totalItems: number }
}

export interface PunishmentTransferPreview {
  previewToken?: string
  groupRevision?: number
  add?: { streamId: string; providerId: string }[]
  servers?: { streamId: string; providerId: string }[]
  remove?: { streamId: string; providerId: string }[]
}

export interface PunishmentPlayer {
  uuid: string
  username: string
}

export interface PunishmentFilters {
  tab: string
  page: number
  search: string
  category: string
  scopeType: string
  scopeId: string
  subjectUuid: string
}
