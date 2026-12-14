<template>
  <div class="advanced">
    <Transition name="u-rise">
      <UCallout v-if="failed" tone="danger">
        <span>{{ t('settings.error.load') }}</span>
        <Button :label="t('admin.refresh')" :disabled="loading" text size="small" @click="load" />
      </UCallout>
    </Transition>
    <div v-if="canUpdate" class="advanced__bar">
      <Button :label="t('admin.create')" icon="pi pi-plus" @click="openDialog()" />
    </div>
    <DataTable :value="entries" :loading="loading" dataKey="key">
      <template #empty>
        <UEmpty icon="pi pi-sliders-h" :title="t('common.no_results')" />
      </template>
      <Column sortable field="key" :header="t('admin.key')">
        <template #body="{ data }">
          <div class="advanced__key">
            <span class="u-mono">{{ data.key }}</span>
            <span v-if="configHint(data.key).title" class="u-muted">{{ t(configHint(data.key).title) }}</span>
          </div>
        </template>
      </Column>
      <Column :header="t('admin.description')">
        <template #body="{ data }">
          <span class="u-muted">{{ configHint(data.key).hint ? t(configHint(data.key).hint) : '' }}</span>
        </template>
      </Column>
      <Column sortable field="value" :header="t('admin.value')">
        <template #body="{ data }"
          ><span class="u-mono advanced__value">{{ data.value }}</span></template
        >
      </Column>
      <Column headerStyle="width: 1%">
        <template #body="{ data }">
          <URowActions :actions="actionsFor(data)" :moreLabel="t('admin.more_actions')" />
        </template>
      </Column>
    </DataTable>

    <SystemConfigDialog v-model:visible="dialog" :entry="editing" :creating="creating" :saving="saving" @save="submit" />
  </div>
</template>

<script setup lang="ts">
import type { RowAction } from '~/components/ui/RowActions.vue'
import { blankConfigEntry } from '~/constants/config'
import { configHint } from '~/constants/config-hints'
import type { ConfigEntry } from '~/types/system'

const PERMISSION = 'panel.config.update'

const { t } = useI18n()
const confirm = useConfirmAction()
const { entries, loading, saving, failed, load, save, remove } = useConfigEntries()
const { canUpdate } = useAccess({ canUpdate: PERMISSION })

const dialog = ref(false)
const creating = ref(true)
const editing = ref<ConfigEntry>(blankConfigEntry())

function openDialog(entry?: ConfigEntry) {
  creating.value = !entry
  editing.value = entry ? { key: entry.key, value: entry.value, type: entry.type, important: entry.important } : blankConfigEntry()
  dialog.value = true
}

async function submit(entry: ConfigEntry) {
  if (await save(entry, creating.value)) dialog.value = false
}

function actionsFor(entry: ConfigEntry & { key: string }): RowAction[] {
  return [
    { key: 'edit', inline: true, label: t('admin.edit'), icon: 'pi pi-pencil', perm: PERMISSION, command: () => openDialog(entry) },
    {
      key: 'delete',
      label: t('admin.delete'),
      icon: 'pi pi-trash',
      danger: true,
      perm: PERMISSION,
      allowed: !entry.important,
      command: () => confirm.remove({ accept: () => remove(entry.key) }),
    },
  ]
}

onMounted(load)
</script>

<style scoped>
.advanced {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.advanced__bar {
  display: flex;
  justify-content: flex-end;
}

.advanced__key {
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.advanced__value {
  overflow-wrap: anywhere;
}
</style>
