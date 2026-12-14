import type { DonateGroup, DonateKit, DonatePeriod, DonatePermission } from '~/types/donate'
import { idsOf, omitKeys } from '~/utils/entity'

export function withPriority<T extends object>(rows: T[] | null | undefined): (T & { priority: number })[] {
  return (rows ?? []).map((row, priority) => ({ ...row, priority }))
}

export function groupPayload(group: DonateGroup) {
  return {
    ...omitKeys(group, ['id']),
    features: withPriority(group.features),
    kits: idsOf(group.kits),
    periods: idsOf(group.periods),
    servers: idsOf(group.servers),
  }
}

export function permissionPayload(permission: DonatePermission) {
  return {
    ...omitKeys(permission, ['id']),
    kits: idsOf(permission.kits),
    periods: idsOf(permission.periods),
    servers: idsOf(permission.servers),
  }
}

export function donateKitPayload(kit: DonateKit) {
  return { name: kit.name, description: kit.description }
}

export function periodPayload(period: DonatePeriod) {
  return { name: period.name, expire: period.expire, multiplier: period.multiplier }
}
