<template>
  <div class="extensions-catalog">
    <UPanel flush>
      <UToolbar>
        <USearch v-model="query" />
        <template #end>
          <div class="extensions-catalog__tools">
            <UCan :perm="PERM_EXTENSIONS_MANAGE">
              <Button :label="t('admin.catalog_by_url')" icon="pi pi-link" severity="secondary" text @click="urlOpen = true" />
              <Button :label="t('admin.catalog_sources')" icon="pi pi-server" severity="secondary" text @click="sourcesOpen = true" />
            </UCan>
            <Button :label="t('admin.refresh')" icon="pi pi-refresh" severity="secondary" text :loading="loading" @click="load(true)" />
          </div>
        </template>
      </UToolbar>
      <DataTable :value="rows" dataKey="key" :loading="loading">
        <template #empty>
          <div v-if="loading && !loaded" class="extensions-catalog__skeleton">
            <USkeleton v-for="n in 3" :key="n" height="44px" />
          </div>
          <UEmpty v-else-if="query" icon="pi pi-search" :title="t('common.no_results')" />
          <UEmpty v-else icon="pi pi-cloud" :title="t('admin.catalog_empty')" :text="t('admin.catalog_empty_hint')" />
        </template>
        <Column :header="t('admin.name')">
          <template #body="{ data }">
            <ExtensionsIdentity
              :name="localizedText(data.name, locale)"
              :meta="`${data.id} · v${data.version} · ${data.source.name}`"
              :text="localizedText(data.description, locale)"
            />
          </template>
        </Column>
        <Column :header="t('admin.status')">
          <template #body="{ data }">
            <div class="extensions-catalog__state">
              <UStatus
                :tone="catalogStatusMeta(data).tone"
                :label="t(catalogStatusMeta(data).label)"
                :icon="catalogStatusMeta(data).icon"
              />
              <span v-if="data.installedVersion" class="extensions-catalog__note u-muted">{{
                t('admin.catalog_installed_version', { version: data.installedVersion })
              }}</span>
              <span v-if="!data.compatible" class="extensions-catalog__note extensions-catalog__note--error">{{
                t('admin.catalog_incompatible', { api: data.unicoreApi })
              }}</span>
            </div>
          </template>
        </Column>
        <Column headerStyle="width: 1%">
          <template #body="{ data }">
            <UCan :perm="PERM_EXTENSIONS_MANAGE">
              <Button
                :label="t(catalogActionLabel(data))"
                :icon="data.status === 'new' ? 'pi pi-download' : 'pi pi-sync'"
                size="small"
                :outlined="data.status !== 'update'"
                :disabled="loading || installing !== null || !data.compatible"
                :loading="installing === data.key"
                @click="install(data)"
              />
            </UCan>
          </template>
        </Column>
      </DataTable>
    </UPanel>

    <TransitionGroup v-if="failedSources.length" name="u-list" tag="div" class="extensions-catalog__issues">
      <UCallout v-for="source in failedSources" :key="source.id" tone="warn">
        {{ t('admin.catalog_source_error', { source: source.name, error: source.error ?? '' }) }}
      </UCallout>
    </TransitionGroup>

    <ExtensionsUrlDialog v-model:visible="urlOpen" :loading="urlLoading" @submit="submitUrl" />
    <ExtensionsSources v-model:visible="sourcesOpen" :kind="kind" @changed="load(true)" />
  </div>
</template>

<script setup lang="ts">
import type { ExtensionKind } from 'unicore-common/extensions'
import { PERM_EXTENSIONS_MANAGE } from '~/constants/extensions'
import type { ExtensionInstallResult } from '~/types/extensions'
import { catalogActionLabel, catalogStatusMeta, filterExtensions, localizedText } from '~/utils/extensions'

const props = defineProps<{ kind: ExtensionKind }>()
const emit = defineEmits<{ installed: [result: ExtensionInstallResult] }>()

const { t } = useI18n()
const locale = useLocale()
const { entries, failedSources, loading, loaded, installing, load, install, installFromUrl } = useExtensionCatalog(props.kind, (result) =>
  emit('installed', result),
)

const query = ref('')
const urlOpen = ref(false)
const urlLoading = ref(false)
const sourcesOpen = ref(false)

const rows = computed(() => filterExtensions(entries.value, query.value, locale.value))

async function submitUrl(url: string, token: string) {
  urlLoading.value = true
  if (await installFromUrl(url, token)) urlOpen.value = false
  urlLoading.value = false
}

onMounted(() => load())
</script>

<style scoped>
.extensions-catalog {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.extensions-catalog__tools {
  display: flex;
  flex-wrap: wrap;
  justify-content: flex-end;
  gap: 8px;
}

.extensions-catalog__skeleton {
  display: flex;
  flex-direction: column;
  gap: 12px;
  padding: 8px 6px;
}

.extensions-catalog__state {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 4px;
}

.extensions-catalog__note {
  font-size: var(--u-t-xs);
}

.extensions-catalog__note--error {
  color: var(--u-danger-text);
}

.extensions-catalog__issues {
  display: flex;
  flex-direction: column;
  gap: 8px;
}
</style>
