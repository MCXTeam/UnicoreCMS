<template>
  <div class="webhooks">
    <UPageHeader :title="t('admin.webhooks_title')" :count="loaded ? webhooks.length : undefined">
      <template #actions>
        <UCan perm="panel.webhooks.create">
          <Button :label="t('admin.create')" icon="pi pi-plus" @click="openDialog()" />
        </UCan>
      </template>
    </UPageHeader>

    <UPanel flush>
      <UToolbar>
        <USearch v-model="search" />
      </UToolbar>
      <USelectionBar v-if="canDeleteMany" :count="selected.length" :clearLabel="t('admin.clear_selection')" @clear="selected = []">
        <Button :label="t('admin.delete')" icon="pi pi-trash" severity="danger" text size="small" @click="removeMany" />
      </USelectionBar>
      <DataTable
        v-model:selection="selected"
        :value="visibleRows"
        :loading="loading"
        paginator
        :rows="DEFAULT_ROWS"
        :rowsPerPageOptions="ROWS_PER_PAGE_OPTIONS"
        dataKey="id"
      >
        <template #empty>
          <UEmpty icon="pi pi-send" :title="t('common.no_results')" />
        </template>
        <Column v-if="canDeleteMany" selectionMode="multiple" headerStyle="width: 44px" />
        <Column sortable field="id" header="ID">
          <template #body="{ data }">
            <span class="u-num">{{ data.id }}</span>
          </template>
        </Column>
        <Column sortable field="name" :header="t('admin.name')" />
        <Column sortable field="type" :header="t('admin.event')">
          <template #body="{ data }">{{ t(`admin.webhook_type_${data.type}`) }}</template>
        </Column>
        <Column sortable field="request" :header="t('admin.format')">
          <template #body="{ data }">
            <span class="u-mono">{{ data.request }}</span>
          </template>
        </Column>
        <Column headerStyle="width: 1%">
          <template #body="{ data }">
            <URowActions :actions="actionsFor(data)" :moreLabel="t('admin.more_actions')" />
          </template>
        </Column>
      </DataTable>
    </UPanel>

    <SystemWebhookDialog v-model:visible="dialog" :webhook="editing" :kinds="kinds" :saving="saving" @save="submit" />
  </div>
</template>

<script setup lang="ts">
import type { RowAction } from '~/components/ui/RowActions.vue'
import { usePermissions } from '~/composables/useAccess'
import { ROWS_PER_PAGE_OPTIONS, DEFAULT_ROWS } from '~/constants/table'
import { blankWebhook } from '~/constants/webhooks'
import type { WebhookDraft, WebhookRow } from '~/types/system'

const { t } = useI18n()
const { can } = usePermissions()
const { webhooks, kinds, loading, saving, loaded, load, save } = useWebhooks()

useHead({ title: computed(() => t('admin.menu_webhooks')) })

const search = ref('')
const dialog = ref(false)
const editing = ref<WebhookDraft>(blankWebhook())

const canDeleteMany = computed(() => can('panel.webhooks.delete.many'))

const visibleRows = computed(() => {
  const query = search.value.trim().toLocaleLowerCase()
  if (!query) return webhooks.value
  return webhooks.value.filter((row) =>
    [row.id, row.name, row.request, t(`admin.webhook_type_${row.type}`)].join(' ').toLocaleLowerCase().includes(query),
  )
})

const selected = useSelection<WebhookRow>(visibleRows)

const { remove, removeMany } = useBulkRemoval<WebhookRow>({
  url: '/admin/webhooks',
  selected,
  reload: load,
  removedKey: 'admin.webhook_deleted',
  removedManyKey: 'admin.webhooks_deleted',
})

function openDialog(row?: WebhookRow) {
  editing.value = row
    ? {
        id: row.id,
        name: row.name,
        type: row.type,
        request: row.request,
        url: row.url,
        target: row.target,
        auto_publish: row.auto_publish,
        update_on_edit: row.update_on_edit,
      }
    : blankWebhook()
  dialog.value = true
}

async function submit(draft: WebhookDraft) {
  if (await save(draft, draft.id === null)) dialog.value = false
}

function actionsFor(row: WebhookRow): RowAction[] {
  return [
    {
      key: 'edit',
      inline: true,
      label: t('admin.edit'),
      icon: 'pi pi-pencil',
      perm: 'panel.webhooks.update',
      command: () => openDialog(row),
    },
    {
      key: 'delete',
      label: t('admin.delete'),
      icon: 'pi pi-trash',
      danger: true,
      perm: 'panel.webhooks.delete',
      command: () => remove(row),
    },
  ]
}

onMounted(load)
</script>

<style scoped>
.webhooks {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

</style>
