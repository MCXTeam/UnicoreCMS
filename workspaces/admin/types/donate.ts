import type { StoreServer } from '~/types/store'

export type DonateServer = StoreServer

export type DonatePermissionType = 'game' | 'web' | 'kit'

export type Persisted<T extends { id: unknown }> = Omit<T, 'id'> & { id: number }

export interface DonatePeriod {
  id: number | null
  name: string | null
  expire: number | null
  multiplier: number | null
}

export interface DonateKitServer {
  server: DonateServer
  image: string | null
  description: string | null
}

export interface DonateKit {
  id: number | null
  name: string | null
  description: string | null
  servers: DonateKitServer[]
}

export interface DonateRole {
  id: string
  name: string
  staff?: boolean
  grantable?: boolean
}

export interface DonateFeature {
  title: string | null
  description: string | null
}

export interface DonatePricing {
  purchasable: boolean
  price: number | null
  sale: number | null
  virtual_percent: number | null
  referal_percent: number | null
  hidden: boolean
  giftable: boolean
  regiftable: boolean
}

export interface DonateGroup extends DonatePricing {
  id: number | null
  name: string | null
  ingame_id: string | null
  description: string | null
  icon: string | null
  features: DonateFeature[]
  servers: DonateServer[]
  web_perms: string[]
  web_role_id: string | null
  kits: Persisted<DonateKit>[]
  periods: Persisted<DonatePeriod>[]
  color: string | null
}

export interface DonatePermission extends DonatePricing {
  id: number | null
  name: string | null
  description: string | null
  type: DonatePermissionType
  servers: DonateServer[]
  kits: Persisted<DonateKit>[]
  periods: Persisted<DonatePeriod>[]
  perms: string[]
  web_perms: string[]
  web_role_id: string | null
}

export type DonateGroupRow = Persisted<DonateGroup>
export type DonatePermissionRow = Persisted<DonatePermission>
export type DonateKitRow = Persisted<DonateKit>
export type DonatePeriodRow = Persisted<DonatePeriod>
