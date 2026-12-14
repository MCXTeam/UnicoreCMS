import type { StoreEntity } from '~/types/store'

export type GiftType = 'real' | 'money' | 'donate' | 'permission' | 'product' | 'kit'

export type GiftField = 'period' | 'server' | 'donate_group' | 'donate_permission' | 'product' | 'kit' | 'amount'

export interface GiftReference extends StoreEntity {
  id: number
}

export interface GiftServer extends StoreEntity {
  id: string
}

export interface GiftDonatePermission extends GiftReference {
  type?: string
}

export interface Gift {
  id: number | null
  promocode: string | null
  type: GiftType
  max_activations: number | null
  expires: Date | null
  product: GiftReference | null
  kit: GiftReference | null
  donate_group: GiftReference | null
  donate_permission: GiftDonatePermission | null
  server: GiftServer | null
  period: GiftReference | null
  amount: number | null
}

export interface GiftRow {
  id: number
  promocode: string
  type: GiftType
  issued_by: string | null
  activations: number
  max_activations: number | null
  expires: string | null
}

export interface GiftActivation {
  userUuid: string
  username: string
  created: string
}

export interface GiftReferences {
  servers: GiftServer[]
  periods: GiftReference[]
  donateGroups: GiftReference[]
  donatePermissions: GiftDonatePermission[]
}
