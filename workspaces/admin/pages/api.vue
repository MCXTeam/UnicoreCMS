<template>
  <div class="api">
    <UPageHeader :title="t('admin.api_title')" :count="loaded ? keys.length : undefined">
      <template #actions>
        <UCan perm="panel.api.manage">
          <Button :label="t('admin.create')" icon="pi pi-plus" @click="openDialog()" />
        </UCan>
      </template>
    </UPageHeader>

    <UPanel flush>
      <DataTable :value="keys" :loading="loading" dataKey="secret">
        <template #empty>
          <UEmpty icon="pi pi-key" :title="t('common.no_results')" />
        </template>
        <Column sortable field="hint" :header="t('admin.api_key')">
          <template #body="{ data }">
            <span class="u-mono">{{ data.hint ? `${data.hint}…` : '—' }}</span>
          </template>
        </Column>
        <Column sortable field="comment" :header="t('admin.comment')">
          <template #body="{ data }">{{ data.comment || '—' }}</template>
        </Column>
        <Column field="servers" :header="t('admin.api_servers')">
          <template #body="{ data }">
            <span v-if="data.servers?.length">{{ serverNames(data.servers) }}</span>
            <span v-else class="u-muted">{{ t('admin.api_servers_all') }}</span>
          </template>
        </Column>
        <Column sortable field="created" :header="t('admin.created')">
          <template #body="{ data }">
            <span class="u-num">{{ dateTime(data.created) }}</span>
          </template>
        </Column>
        <Column headerStyle="width: 1%">
          <template #body="{ data }">
            <URowActions :actions="actionsFor(data)" :moreLabel="t('admin.more_actions')" />
          </template>
        </Column>
      </DataTable>
    </UPanel>

    <SystemApiKeyDialog
      v-model:visible="dialog"
      :token="editing"
      :editing="Boolean(editing.secret)"
      :servers="servers"
      :saving="saving"
      @save="submit"
    />
    <SystemApiKeyReveal v-model:visible="revealed" :secret="createdKey" />
  </div>
</template>

<script setup lang="ts">
import type { RowAction } from '~/components/ui/RowActions.vue'
import { blankApiKey } from '~/constants/api-keys'
import type { ApiKeyDraft, ApiKeyRow } from '~/types/system'

const PERMISSION = 'panel.api.manage'

const { t } = useI18n()
const { dateTime } = useFormat()
const confirm = useConfirmAction()
const { keys, servers, loading, saving, loaded, load, create, update, remove } = useApiKeys()

useHead({ title: computed(() => t('admin.menu_api')) })

const dialog = ref(false)
const editing = ref<ApiKeyDraft>(blankApiKey())
const createdKey = ref('')
const revealed = ref(false)

const serverNames = (ids: string[]) => ids.map((id) => servers.value.find((server) => server.id === id)?.name ?? id).join(', ')

function openDialog(row?: ApiKeyRow) {
  editing.value = row
    ? { secret: row.secret, hint: row.hint, comment: row.comment, perms: row.perms ?? [], allow: row.allow ?? [], servers: row.servers ?? [] }
    : blankApiKey()
  dialog.value = true
}

async function submit(draft: ApiKeyDraft) {
  const secret = editing.value.secret
  if (secret) {
    if (await update({ ...draft, secret })) dialog.value = false
    return
  }
  const key = await create(draft)
  if (!key) return
  dialog.value = false
  createdKey.value = key
  revealed.value = true
}

function actionsFor(row: ApiKeyRow): RowAction[] {
  return [
    { key: 'edit', inline: true, label: t('admin.edit'), icon: 'pi pi-pencil', perm: PERMISSION, command: () => openDialog(row) },
    {
      key: 'delete',
      label: t('admin.delete'),
      icon: 'pi pi-trash',
      danger: true,
      perm: PERMISSION,
      command: () => confirm.remove({ accept: () => remove(row.secret) }),
    },
  ]
}

onMounted(load)
</script>

<style scoped>
.api {
  display: flex;
  flex-direction: column;
  gap: 20px;
}
</style>
