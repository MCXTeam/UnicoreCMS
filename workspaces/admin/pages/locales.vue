<template>
  <div class="locales">
    <UPageHeader :count="messages.keys.value.length || undefined">
      <template #actions>
        <Button :label="t('admin.languages')" icon="pi pi-globe" severity="secondary" outlined @click="languagesOpen = true" />
        <UCan perm="panel.locales.update">
          <Button
            :loading="messages.saving.value"
            :disabled="!messages.ready.value || !messages.changed.value"
            :label="saveLabel"
            icon="pi pi-check"
            @click="messages.save()"
          />
        </UCan>
      </template>
    </UPageHeader>

    <UPanel flush>
      <UToolbar>
        <USearch v-model="search" />
        <Select
          v-model="messages.code.value"
          :options="messages.locales.value"
          optionLabel="name"
          optionValue="code"
          :aria-label="t('admin.language')"
          appendTo="body"
          @update:modelValue="messages.loadMessages()"
        />
        <template #end>
          <UCan perm="panel.locales.update">
            <Button
              :label="t('admin.add_key')"
              icon="pi pi-plus"
              severity="secondary"
              outlined
              :disabled="!messages.ready.value"
              @click="keyOpen = true"
            />
          </UCan>
        </template>
      </UToolbar>
      <DataTable :value="rows" :loading="messages.loading.value" :rows="DEFAULT_ROWS" paginator dataKey="key">
        <template #empty>
          <UTableState
            icon="pi pi-language"
            :title="t('admin.no_keys')"
            :loading="messages.loading.value"
            :query="search"
            @reset="search = ''"
          />
        </template>
        <Column field="key" :header="t('admin.key')" sortable>
          <template #body="{ data }"
            ><span class="u-mono locales__key">{{ data.key }}</span></template
          >
        </Column>
        <Column field="value" :header="t('admin.value')">
          <template #header>
            <i
              v-if="!canUpdate"
              v-tooltip.top="lockReason"
              class="pi pi-lock locales__lock"
              role="img"
              tabindex="0"
              :aria-label="lockReason"
            />
          </template>
          <template #body="{ data }">
            <Textarea
              class="locales__value"
              :class="{ 'is-changed': isChanged(data.key, messages.messages.value, messages.original.value) }"
              rows="1"
              autoResize
              :aria-label="data.key"
              :modelValue="messages.messages.value[data.key]"
              :disabled="!canUpdate || !messages.ready.value"
              :placeholder="messages.original.value[data.key] ? '' : t('admin.no_translation')"
              @update:modelValue="messages.setMessage(data.key, $event)"
            />
          </template>
        </Column>
        <Column headerStyle="width: 1%">
          <template #body="{ data }">
            <URowActions :actions="actionsFor(data.key)" :moreLabel="t('admin.more_actions')" />
          </template>
        </Column>
      </DataTable>
    </UPanel>
    <p class="locales__hint">{{ t('admin.locales_hint') }}</p>

    <LocalesKeyDialog v-model:visible="keyOpen" :saving="messages.saving.value" :add="messages.addKey" />
    <LocalesLanguagesDialog
      v-model:visible="languagesOpen"
      :locales="messages.locales.value"
      :canManage="canManage"
      @changed="messages.load()"
    />
  </div>
</template>

<script setup lang="ts">
import type { RowAction } from '~/types/ui'
import { DEFAULT_ROWS } from '~/constants/table'
import { isChanged } from '~/utils/locales'

const { t } = useI18n()
const { canUpdate, canManage } = useAccess({ canUpdate: 'panel.locales.update', canManage: 'panel.locales.manage' })
const { label: permissionLabel } = usePermissionCatalog()
const messages = useLocaleMessages()

const search = ref('')
const keyOpen = ref(false)
const languagesOpen = ref(false)

const lockReason = computed(() => t('admin.access_requires', { permission: permissionLabel('panel.locales.update') }))
const saveLabel = computed(() => (messages.changed.value ? `${t('common.save')} · ${messages.changed.value}` : t('common.save')))

const rows = computed(() => {
  const needle = search.value.trim().toLowerCase()
  const all = messages.keys.value.map((key) => ({ key, value: messages.original.value[key] || '' }))
  return needle ? all.filter((row) => row.key.toLowerCase().includes(needle) || row.value.toLowerCase().includes(needle)) : all
})

const actionsFor = (key: string): RowAction[] => [
  {
    key: 'delete',
    inline: true,
    label: t('admin.delete'),
    icon: 'pi pi-trash',
    perm: 'panel.locales.update',
    allowed: messages.ready.value,
    command: () => messages.removeKey(key),
  },
]

onMounted(messages.load)
</script>

<style scoped>
.locales {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.locales__key {
  overflow-wrap: anywhere;
}

.locales__lock {
  color: var(--u-ink-3);
  border-radius: var(--u-r-tag);
  cursor: help;
}

.locales__value {
  width: 100%;
  min-width: 14rem;
  transition: border-color var(--u-dur) var(--u-ease);
}

.locales__value.is-changed {
  border-color: var(--u-accent);
}

.locales__hint {
  color: var(--u-ink-2);
  font-size: var(--u-t-sm);
  line-height: 1.45;
}
</style>
