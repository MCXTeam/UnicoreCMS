import type { RoleForm, RoleRow } from '~/types/roles'
import { roleCreatePayload, roleUpdatePayload } from '~/utils/role'
import { useLoadState } from '~/composables/useLoadState'
import { isConflict } from '~/utils/http'

const ROLES_URL = '/admin/roles'

export function useRoleAdmin(search?: Ref<string>) {
  const { $api } = useNuxtApp()
  const { t } = useI18n()
  const notify = useNotify()
  const confirm = useConfirmAction()
  const roles = ref<RoleRow[]>([])
  const saving = ref(false)
  const { loading, loaded, failed, run, bindings } = useLoadState(true)

  const load = () =>
    run(
      () => $api.get<RoleRow[]>(ROLES_URL),
      (response) => {
        roles.value = response.data
      },
    )

  const stateBindings = bindings({ retry: load, search })

  async function save(request: () => Promise<unknown>, successKey: string, failureKey: (error: unknown) => string): Promise<boolean> {
    saving.value = true

    try {
      await request()
      notify.success(t(successKey))
      await load()

      return true
    } catch (error) {
      notify.error(error, failureKey(error))

      return false
    } finally {
      saving.value = false
    }
  }

  const create = (role: RoleForm) =>
    save(
      () => $api.post(ROLES_URL, roleCreatePayload(role)),
      'admin.role_created',
      (error) =>
        isConflict(error)
          ? 'admin.role_exists'
          : 'admin.invalid_data',
    )

  const update = (role: RoleForm) =>
    save(
      () => $api.patch(`${ROLES_URL}/${role.id}`, roleUpdatePayload(role)),
      'admin.role_updated',
      () => 'admin.invalid_data',
    )

  function remove(id: string) {
    confirm.remove({
      accept: async () => {
        loading.value = true

        try {
          await $api.delete(`${ROLES_URL}/${id}`)
          notify.success(t('admin.role_deleted'))
        } catch (error) {
          notify.error(error)
        }

        await load()
      },
    })
  }

  return { roles, loading, loaded, failed, stateBindings, saving, load, create, update, remove }
}
