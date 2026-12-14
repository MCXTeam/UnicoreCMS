import type { ExtensionKind } from 'unicore-common/extensions'
import { EXTENSION_MESSAGE_LIFE, THEME_SECTIONS, type ThemeSide } from '~/constants/extensions'
import type { ExtensionInstallResult, ModuleItem, ThemeItem, ThemesResponse } from '~/types/extensions'
import { installNextSteps, installSummaryKey } from '~/utils/extensions'

export function useExtensionInstallReport() {
  const { t } = useI18n()
  const notify = useNotify()

  return {
    installed: (result: ExtensionInstallResult) =>
      notify.success(installNextSteps(result, t), t(installSummaryKey(result)), EXTENSION_MESSAGE_LIFE),
    failed: (error: unknown) => notify.error(error, 'admin.extension_install_error'),
  }
}

export function useExtensionRebuild(reload: () => Promise<void>) {
  const open = ref(false)
  const sides = ref<ThemeSide[] | null>(null)

  function show(preset: ThemeSide[] | null = null) {
    sides.value = preset
    open.value = true
  }

  async function afterInstall(result?: ExtensionInstallResult) {
    await reload()
    if (result?.steps?.rebuild) show(result.sides ?? null)
  }

  return { open, sides, show, afterInstall }
}

export function useExtensionRemoval(kind: ExtensionKind, reload: () => Promise<void>) {
  const { $api } = useNuxtApp()
  const { t } = useI18n()
  const notify = useNotify()
  const confirm = useConfirmAction()
  const removing = ref(false)

  function remove(item: { id: string }) {
    confirm.remove({
      header: item.id,
      message: t(`admin.${kind}_remove_confirm`),
      acceptLabel: t('admin.extension_remove'),
      accept: async () => {
        removing.value = true
        try {
          await $api.delete(`/admin/extensions/${kind}/${item.id}`)
          notify.success(t(`admin.${kind}_removed`))
        } catch (error) {
          notify.error(error, `admin.${kind}_remove_error`)
        } finally {
          removing.value = false
        }
        await reload()
      },
    })
  }

  return { removing, remove }
}

export function useModules() {
  const { $api } = useNuxtApp()
  const { t } = useI18n()
  const notify = useNotify()
  const { items: modules, loading, loaded, load } = useRemoteList<ModuleItem>('/admin/modules')
  const { saving, run } = useSaveAction()

  async function setEnabled(module: ModuleItem, enabled: boolean) {
    let rebuildRequired = false
    const saved = await run(async () => {
      rebuildRequired = Boolean(
        (await $api.patch<{ rebuildRequired?: boolean }>(`/admin/modules/${module.id}`, { enabled })).data.rebuildRequired,
      )
    })
    if (!saved) return
    notify.warn(
      t(rebuildRequired ? 'admin.module_restart_rebuild' : 'admin.module_restart'),
      t(enabled ? 'admin.module_enabled' : 'admin.module_disabled'),
    )
    await load()
  }

  return { modules, loading, saving, loaded, load, setEnabled }
}

export function useThemes() {
  const { $api } = useNuxtApp()
  const { t } = useI18n()
  const notify = useNotify()
  const { saving, run } = useSaveAction()
  const themes = ref<ThemeItem[]>([])
  const locked = ref<Record<ThemeSide, boolean>>({ client: false, admin: false })
  const loading = ref(true)
  const loaded = ref(false)

  async function load() {
    loading.value = true
    try {
      const { data } = await $api.get<ThemesResponse>('/admin/themes')
      themes.value = data.themes
      locked.value = data.locked
      loaded.value = true
    } catch (error) {
      notify.error(error)
    } finally {
      loading.value = false
    }
  }

  async function setActive(id: string | null, side: ThemeSide) {
    const saved = await run(() => $api.put('/admin/themes/active', { id, side }))
    if (!saved) return
    notify.warn(t(THEME_SECTIONS[side].rebuilt), t(id ? 'admin.theme_activated' : 'admin.theme_deactivated'))
    await load()
  }

  return { themes, locked, loading, saving, loaded, load, setActive }
}
