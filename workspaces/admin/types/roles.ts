import type { RoleBadgeEffect } from 'unicore-common/roles'

export interface RoleForm {
  id: string | null
  name: string | null
  priority: number
  referal_percent: number | null
  perms: string[]
  color: string | null
  staff: boolean
  badge: boolean
  badge_color: string | null
  badge_background: string | null
  badge_background_end: string | null
  badge_image: string | null
  badge_effect: RoleBadgeEffect
}

export interface RoleRow extends Omit<RoleForm, 'id'> {
  id: string
  grantable: boolean
  important?: boolean
}
