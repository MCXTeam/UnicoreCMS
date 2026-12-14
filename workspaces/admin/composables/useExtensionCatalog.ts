import type { ExtensionKind } from 'unicore-common/extensions'
import type { CatalogEntry, CatalogResponse, CatalogSource, ExtensionInstallResult } from '~/types/extensions'
import { catalogEntryKey } from '~/utils/extensions'

export function useExtensionCatalog(kind: ExtensionKind, onInstalled: (result: ExtensionInstallResult) => void) {
  const { $api } = useNuxtApp()
  const report = useExtensionInstallReport()
  const notify = useNotify()
  const entries = ref<(CatalogEntry & { key: string })[]>([])
  const sources = ref<CatalogSource[]>([])
  const loading = ref(false)
  const loaded = ref(false)
  const installing = ref<string | null>(null)
  const failedSources = computed(() => sources.value.filter((source) => source.error))

  async function load(refresh = false) {
    loading.value = true
    try {
      const { data } = await $api.get<CatalogResponse>('/admin/extensions/catalog', { params: { kind, refresh: refresh ? 1 : undefined } })
      entries.value = data.entries.map((entry) => ({ ...entry, key: catalogEntryKey(entry) }))
      sources.value = data.sources
      loaded.value = true
    } catch (error) {
      notify.error(error)
    } finally {
      loading.value = false
    }
  }

  async function finish(result: ExtensionInstallResult) {
    report.installed(result)
    onInstalled(result)
    await load()
  }

  async function install(entry: CatalogEntry) {
    installing.value = catalogEntryKey(entry)
    try {
      const { data } = await $api.post<ExtensionInstallResult>('/admin/extensions/catalog/install', {
        kind: entry.kind,
        id: entry.id,
        sourceId: entry.source.id,
      })
      await finish(data)
    } catch (error) {
      report.failed(error)
    } finally {
      installing.value = null
    }
  }

  async function installFromUrl(url: string, token: string): Promise<boolean> {
    try {
      const { data } = await $api.post<ExtensionInstallResult>('/admin/extensions/url', { url, token: token || undefined })
      await finish(data)
      return true
    } catch (error) {
      report.failed(error)
      return false
    }
  }

  return { entries, sources, failedSources, loading, loaded, installing, load, install, installFromUrl }
}
