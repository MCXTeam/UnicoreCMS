import { RoleBadgeEffect } from 'unicore-common/roles'
import type { RoleForm } from '~/types/roles'

export const ROLE_ID_PATTERN = /^[a-z]+$/

export function blankRole(): RoleForm {
  return {
    id: null,
    name: null,
    priority: 0,
    referal_percent: null,
    perms: [],
    color: null,
    staff: false,
    badge: false,
    badge_color: null,
    badge_background: null,
    badge_background_end: null,
    badge_image: null,
    badge_effect: RoleBadgeEffect.None,
  }
}

export function roleFormFrom(source: Partial<RoleForm>): RoleForm {
  const blank = blankRole()
  const picked = Object.fromEntries(
    Object.keys(blank).map((key) => [key, (source as Record<string, unknown>)[key] ?? blank[key as keyof RoleForm]]),
  )

  return { ...blank, ...picked, perms: [...(source.perms ?? [])] }
}

export function roleCreatePayload(role: RoleForm): Omit<RoleForm, 'badge_image'> {
  const { badge_image: _image, ...payload } = role

  return payload
}

export function roleUpdatePayload(role: RoleForm): Omit<RoleForm, 'badge_image' | 'id'> {
  const { id: _id, ...payload } = roleCreatePayload(role)

  return payload
}

export function hasGradient(effect: RoleBadgeEffect): boolean {
  return effect === RoleBadgeEffect.Gradient || effect === RoleBadgeEffect.AnimatedGradient
}
