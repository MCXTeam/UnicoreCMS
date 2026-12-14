import type { DonateGroup, DonatePeriod, DonatePermission, UserRole, UserServer } from '~/types/users'

export function useUserReferences(withDonate: Ref<boolean>) {
  const { $api } = useNuxtApp()
  const roles = ref<UserRole[]>([])
  const servers = ref<UserServer[]>([])
  const periods = ref<DonatePeriod[]>([])
  const donatePermissions = ref<DonatePermission[]>([])
  const donateGroups = ref<DonateGroup[]>([])

  const optional = <T>(url: string, enabled = true): Promise<T[]> =>
    enabled
      ? $api
          .get<T[]>(url, { silent: true })
          .then((response) => response.data)
          .catch(() => [])
      : Promise.resolve([])

  async function load() {
    const [loadedRoles, loadedServers, loadedPeriods, loadedPermissions, loadedGroups] = await Promise.all([
      optional<UserRole>('/admin/roles'),
      optional<UserServer>('/servers'),
      optional<DonatePeriod>('/donates/periods', withDonate.value),
      optional<DonatePermission>('/donates/permissions', withDonate.value),
      optional<DonateGroup>('/donates/groups', withDonate.value),
    ])

    roles.value = loadedRoles
    servers.value = loadedServers
    periods.value = loadedPeriods
    donatePermissions.value = loadedPermissions
    donateGroups.value = loadedGroups
  }

  return { roles, servers, periods, donatePermissions, donateGroups, load }
}
