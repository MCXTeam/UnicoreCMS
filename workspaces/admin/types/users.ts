export type EntityId = string | number

export interface SkinAsset {
  file?: string | null
}

export interface UserRole {
  id: string
  name: string
  important?: boolean
  grantable?: boolean
}

export interface UserServer {
  id: string
  name: string
  icon?: string | null
}

export interface UserBan {
  reason: string
  expires: string | null
}

export interface UserProfile {
  uuid: string
  username: string
  email: string | null
  activated: boolean
  superuser: boolean | null
  perms: string[] | null
  real: number
  virtual: number
  created: string
  two_factor_enabled: boolean | null
  skin: SkinAsset | null
  cloak: SkinAsset | null
  ban: UserBan | null
  roles: UserRole[]
  manual_roles?: string[]
  donate_roles?: UserRole[]
  legacy_roles?: UserRole[]
}

export interface UserMoneyRow {
  server: UserServer
  money: number
}

export interface DonatePeriod {
  id: EntityId
  name: string
}

export interface DonateGroup {
  id: EntityId
  name: string
  icon?: string | null
  servers?: { id: string }[]
}

export interface DonatePermission {
  id: EntityId
  name: string
  type: string
  servers?: { id: string }[]
}

export interface UserGroupGrant {
  id: EntityId
  server: UserServer
  group: DonateGroup
  expired: string | null
}

export interface UserPermissionGrant {
  id: EntityId
  server: UserServer | null
  permission: DonatePermission
  expired: string | null
}

export interface StockProduct {
  id: EntityId
  name: string
  icon?: string | null
  categories?: { id: EntityId; name: string }[]
}

export interface StockKit {
  id: EntityId
  name: string
  icon?: string | null
}

export interface WarehouseItem {
  id: EntityId
  amount: number
  product: StockProduct
}

export type UserGrantKind = 'groups' | 'permissions'

export type StockKind = 'product' | 'kit'

export interface GroupGrantForm {
  server: UserServer | null
  group: DonateGroup | null
  period: DonatePeriod | null
}

export interface PermissionGrantForm {
  permission: DonatePermission | null
  server: UserServer | null
  period: DonatePeriod | null
}

export interface StockGrantForm {
  server: UserServer | null
  item: StockProduct | StockKit | null
  amount: number | null
}

export interface SelectableEntity {
  id: EntityId
  name: string
  icon?: string | null
}
