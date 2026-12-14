<template>
  <div class="kits">
    <UPageHeader :count="table.loaded.value ? table.total.value : undefined">
      <template #actions>
        <UCan perm="panel.store.kits.create">
          <Button :label="t('admin.create')" icon="pi pi-plus" @click="openEditor()" />
        </UCan>
      </template>
    </UPageHeader>

    <UPanel flush>
      <UToolbar>
        <USearch v-model="table.search.value" @search="table.applySearch()" />
        <StoreServerPicker
          v-model="filterServers"
          class="kits__filter"
          :options="servers"
          :placeholder="t('admin.choose_servers')"
          :aria-label="t('admin.servers')"
          display="comma"
          :maxSelectedLabels="1"
          showClear
          @change="table.applySearch()"
        />
        <StoreCategoryPicker
          v-model="filterCategories"
          class="kits__filter"
          :placeholder="t('admin.choose_categories')"
          :aria-label="t('admin.categories')"
          @item-select="table.applySearch()"
          @item-unselect="table.applySearch()"
        />
      </UToolbar>
      <USelectionBar v-if="canDeleteMany" :count="selected.length" :clearLabel="t('admin.clear_selection')" @clear="selected = []">
        <Button :label="t('admin.delete')" icon="pi pi-trash" severity="danger" text size="small" @click="removal.removeMany" />
      </USelectionBar>
      <DataTable v-model:selection="selected" v-bind="table.bindings.value" dataKey="id">
        <template #empty>
          <UTableState icon="pi pi-box" v-bind="table.stateBindings.value" />
        </template>
        <Column v-if="canDeleteMany" selectionMode="multiple" headerStyle="width: 44px" />
        <Column field="id" header="ID" sortable headerStyle="width: 120px">
          <template #body="{ data }"
            ><span class="u-num u-muted">{{ data.id }}</span></template
          >
        </Column>
        <Column field="name" :header="t('admin.name')" sortable>
          <template #body="{ data }">
            <div class="kits__entity">
              <IconAvatar :path="data.icon" shape="square" />
              <strong class="kits__name">{{ data.name }}</strong>
            </div>
          </template>
        </Column>
        <Column field="price" :header="t('admin.price')" sortable headerClass="kits__money" bodyClass="kits__money">
          <template #body="{ data }"
            ><span class="u-num">{{ money(data.price) }}</span></template
          >
        </Column>
        <Column field="sale" :header="t('admin.sale')" sortable>
          <template #body="{ data }"
            ><span class="u-num">{{ data.sale ? `${data.sale}%` : '—' }}</span></template
          >
        </Column>
        <Column :header="t('admin.servers')">
          <template #body="{ data }"><EntitySummary :items="data.servers || []" /></template>
        </Column>
        <Column :header="t('admin.categories')">
          <template #body="{ data }"><EntitySummary :items="data.categories || []" /></template>
        </Column>
        <Column headerStyle="width: 1%">
          <template #body="{ data }">
            <URowActions :actions="actionsFor(data)" :moreLabel="t('admin.more_actions')" />
          </template>
        </Column>
      </DataTable>
    </UPanel>

    <StoreKitDialog ref="editor" :servers="servers" @saved="table.load" />
    <UIconDialog
      v-model:visible="iconOpen"
      :entity="iconKit"
      endpoint="/store/kits/icon"
      :header="t('admin.kit_icon')"
      @changed="table.load"
    />
  </div>
</template>

<script setup lang="ts">
import { QUERY_KEYS } from '~/constants/query-actions'
import type { RowAction } from '~/types/ui'
import type { StoreEntity, StoreKitRow, StoreServer } from '~/types/store'

const { t } = useI18n()
const { $api } = useNuxtApp()
const notify = useNotify()
const { money } = useFormat()
const { can, canOn } = usePermissions()

const filterServers = ref<StoreServer[] | null>(null)
const filterCategories = ref<StoreEntity[] | null>(null)

const table = useLazyTable<StoreKitRow>({
  url: '/store/kits',
  params: () => {
    const params: Record<string, string> = {}
    if (filterServers.value?.length) params['filter.servers'] = filterServers.value.map((server) => server.id).join(',')
    if (filterCategories.value?.length) params['filter.categories'] = filterCategories.value.map((category) => category.id).join(',')
    return params
  },
})

const servers = ref<StoreServer[]>([])
const queryReady = ref(false)
const selected = useSelection<StoreKitRow>(table.items)
const editor = ref<{ open: (row?: StoreKitRow | null, defaults?: object) => Promise<void> }>()
const iconOpen = ref(false)
const iconKit = ref<StoreKitRow | null>(null)

const canDeleteMany = computed(() => can('panel.store.kits.delete.many'))

const removal = useBulkRemoval({
  url: '/store/kits',
  selected,
  reload: table.load,
  removedKey: 'admin.kit_deleted',
  removedManyKey: 'admin.kits_deleted',
})

function actionsFor(kit: StoreKitRow): RowAction[] {
  const editable = canOn('panel.store.kits.update', kit.servers)
  return [
    { key: 'edit', inline: true, label: t('admin.edit'), icon: 'pi pi-pencil', allowed: editable, command: () => openEditor(kit) },
    { key: 'icon', label: t('admin.kit_icon'), icon: 'pi pi-images', allowed: editable, command: () => openIcon(kit) },
    {
      key: 'delete',
      label: t('admin.delete'),
      icon: 'pi pi-trash',
      danger: true,
      allowed: canOn('panel.store.kits.delete', kit.servers) && !kit.important,
      command: () => removal.remove(kit),
    },
  ]
}

function openEditor(kit: StoreKitRow | null = null) {
  return editor.value?.open(kit, { servers: filterServers.value, categories: filterCategories.value })
}

async function openFromQuery(value: string) {
  const id = Number(value)
  const kit =
    table.items.value.find((row) => row.id === id) ??
    (await $api
      .get<StoreKitRow>(`/store/kits/${id}`, { silent: true })
      .then((response) => response.data)
      .catch(() => null))
  if (!kit || !canOn('panel.store.kits.update', kit.servers)) return false
  await openEditor(kit)
}

useQueryAction(QUERY_KEYS.edit, openFromQuery, queryReady)

function openIcon(kit: StoreKitRow) {
  iconKit.value = kit
  iconOpen.value = true
}

onMounted(async () => {
  const [, loaded] = await Promise.all([
    table.load(),
    $api
      .get('/servers')
      .then((response) => response.data)
      .catch((error) => notify.error(error)),
  ])
  servers.value = loaded ?? []
  queryReady.value = true
})
</script>

<style scoped>
.kits {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.kits__filter {
  flex: 0 1 220px;
  min-width: 0;
}

.kits__entity {
  display: flex;
  align-items: center;
  gap: 12px;
  min-width: 0;
}

.kits__name {
  color: var(--u-ink);
  font-weight: 600;
  overflow-wrap: anywhere;
}

.kits :deep(.kits__money) {
  text-align: right;
  white-space: nowrap;
}

.kits :deep(.kits__money .p-datatable-column-header-content) {
  justify-content: flex-end;
}
</style>
