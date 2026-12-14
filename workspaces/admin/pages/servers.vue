<template>
  <div class="servers">
    <UPageHeader :subtitle="t('admin.servers_subtitle')" :count="list.loaded.value ? list.servers.value.length : undefined">
      <template #actions>
        <UCan perm="panel.servers.issuance">
          <Button :label="t('admin.rcon_issuance')" icon="pi pi-code" severity="secondary" outlined @click="templatesOpen = true" />
        </UCan>
        <UCan perm="panel.servers.create">
          <Button :label="t('admin.create')" icon="pi pi-plus" @click="dialog?.open()" />
        </UCan>
      </template>
    </UPageHeader>

    <UPanel flush>
      <DataTable :value="list.servers.value" :loading="list.loading.value" dataKey="id" :rowClass="rowClass" @row-reorder="onReorder">
        <template #empty>
          <UTableState icon="pi pi-server" :title="t('admin.servers_empty')" v-bind="list.stateBindings.value" />
        </template>
        <Column v-if="canSort" rowReorder headerStyle="width: 44px" headerClass="servers__col-reorder" bodyClass="servers__col-reorder" />
        <Column field="name" :header="t('admin.name')">
          <template #body="{ data }">
            <div class="servers__entity">
              <IconAvatar class="servers__icon" :path="data.icon" icon="pi pi-server" shape="square" />
              <div class="servers__text">
                <strong class="servers__name">
                  {{ data.name }}
                  <UPill v-if="data.wipe" tone="wait" label="WIPE" />
                </strong>
                <span class="u-mono u-muted servers__meta">{{ [data.id, data.version].filter(Boolean).join(' · ') }}</span>
              </div>
            </div>
          </template>
        </Column>
        <Column :header="t('admin.issuance_method')">
          <template #body="{ data }"><UPill tone="off" :label="deliveryBadge(data.delivery_mode)" /></template>
        </Column>
        <Column :header="t('admin.chart_online')">
          <template #body="{ data }">
            <ServersOnlineCell :entry="online.entries.value.get(data.id)" :name="data.name" />
          </template>
        </Column>
        <Column :header="t('admin.status')">
          <template #body="{ data }">
            <UStatus :tone="stateOf(data.id).tone" :label="t(stateOf(data.id).label)" />
          </template>
        </Column>
        <Column headerStyle="width: 1%">
          <template #body="{ data }">
            <URowActions :actions="actionsFor(data)" :moreLabel="t('admin.more_actions')" />
          </template>
        </Column>
      </DataTable>
    </UPanel>

    <ServersDialog ref="dialog" @saved="list.load()" @queue="openQueue" />
    <ServersMediaDialog v-model:visible="mediaOpen" :server="mediaServer" @changed="list.load()" />
    <ServersRconTemplatesDialog v-model:visible="templatesOpen" />
    <ServersRconQueue
      v-model:visible="queueOpen"
      :serverId="queueServerId"
      :serverName="queueServerId ? findServer(queueServerId)?.name : undefined"
    />
  </div>
</template>

<script setup lang="ts">
import type { DataTableRowReorderEvent } from 'primevue/datatable'
import type { RowAction } from '~/types/ui'
import { QUERY_KEYS } from '~/constants/query-actions'
import { DELIVERY_MODES, DELIVERY_RCON } from '~/constants/servers'
import { SERVER_STATE } from '~/constants/status/servers'
import type { ServerRow } from '~/types/servers'

const { t } = useI18n()
const confirm = useConfirmAction()
const notify = useNotify()
const { can, canOn } = usePermissions()
const list = useServersList()
const online = useServerOnline()

const dialog = ref<{ open: (row?: ServerRow | null) => Promise<void> }>()
const mediaOpen = ref(false)
const mediaId = ref<string | null>(null)
const templatesOpen = ref(false)
const queueOpen = ref(false)
const queueServerId = ref<string | null>(null)

const canSort = computed(() => can('panel.servers.sort'))
const mediaServer = computed(() => list.servers.value.find((server) => server.id === mediaId.value) ?? null)

const deliveryBadge = (mode: number) => DELIVERY_MODES.find((item) => item.value === mode)?.badge ?? ''

function stateOf(id: string) {
  const entry = online.entries.value.get(id)
  if (!entry) return SERVER_STATE.unknown
  return entry.online ? SERVER_STATE.up : SERVER_STATE.down
}

const rowClass = (server: ServerRow) => (online.entries.value.get(server.id)?.online === false ? 'is-down' : '')

function actionsFor(server: ServerRow): RowAction[] {
  const editable = canOn('panel.servers.update', server.id)

  return [
    {
      key: 'edit',
      inline: true,
      label: t('admin.edit'),
      icon: 'pi pi-pencil',
      allowed: editable,
      command: () => dialog.value?.open(server),
    },
    {
      key: 'media',
      inline: true,
      label: t('admin.media_dialog'),
      icon: 'pi pi-images',
      allowed: editable,
      command: () => openMedia(server),
    },
    {
      key: 'queue',
      label: t('admin.rcon_queue'),
      icon: 'pi pi-list',
      allowed: server.delivery_mode === DELIVERY_RCON && canOn('panel.servers.rcon', server.id),
      command: () => openQueue(server.id),
    },
    {
      key: 'delete',
      label: t('admin.delete'),
      icon: 'pi pi-trash',
      danger: true,
      allowed: can('panel.servers.delete') && !server.important,
      command: () => remove(server),
    },
  ]
}

function openMedia(server: ServerRow) {
  mediaId.value = server.id
  mediaOpen.value = true
}

function openQueue(serverId: string) {
  queueServerId.value = serverId
  queueOpen.value = true
}

function onReorder(event: DataTableRowReorderEvent) {
  return list.reorder(event.value)
}

function remove(server: ServerRow) {
  confirm.remove({
    accept: async () => {
      if (await list.remove(server.id)) notify.success(t('admin.server_deleted'))
    },
  })
}

function findServer(id: string) {
  return list.servers.value.find((server) => server.id === id)
}

function openQueueFromQuery(id: string) {
  if (!findServer(id) || !canOn('panel.servers.rcon', id)) return false
  openQueue(id)
}

async function openEditorFromQuery(id: string) {
  const server = findServer(id)
  if (!server || !canOn('panel.servers.update', id)) return false
  await dialog.value?.open(server)
}

useQueryAction(QUERY_KEYS.rcon, openQueueFromQuery, list.loaded)
useQueryAction(QUERY_KEYS.edit, openEditorFromQuery, list.loaded)

onMounted(() => list.load())
</script>

<style scoped>
.servers {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.servers__entity {
  display: flex;
  align-items: center;
  gap: 12px;
  min-width: 0;
}

.servers__icon {
  flex: none;
  width: 40px;
  height: 40px;
  border-radius: var(--u-r-inner);
  transition:
    filter var(--u-dur) var(--u-ease),
    opacity var(--u-dur) var(--u-ease);
}

.servers :deep(.is-down) .servers__icon {
  filter: grayscale(1);
  opacity: 0.6;
}

.servers__text {
  display: flex;
  flex-direction: column;
  gap: 2px;
  min-width: 0;
}

.servers__name {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 8px;
  color: var(--u-ink);
  font-weight: 600;
  overflow-wrap: anywhere;
}

.servers__meta {
  font-size: var(--u-t-xs);
}

@container records (max-width: 55rem) {
  .servers :deep(.servers__col-reorder) {
    display: none;
  }
}
</style>
