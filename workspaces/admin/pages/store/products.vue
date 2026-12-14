<template>
  <div class="products">
    <UPageHeader :title="t('admin.products')" :count="table.loaded.value ? table.total.value : undefined">
      <template #actions>
        <template v-if="canImport || canExport">
          <Button
            :label="t('admin.import_export')"
            icon="pi pi-chevron-down"
            iconPos="right"
            severity="secondary"
            outlined
            aria-haspopup="menu"
            aria-controls="products-transfer-menu"
            @click="transferMenu?.toggle($event)"
          />
          <Menu id="products-transfer-menu" ref="transferMenu" :model="transferActions" popup />
        </template>
        <UCan perm="panel.store.products.create">
          <Button :label="t('admin.create')" icon="pi pi-plus" @click="openEditor()" />
        </UCan>
      </template>
    </UPageHeader>

    <UPanel flush>
      <UToolbar>
        <USearch v-model="table.search.value" @submit="applyFilters" />
        <StoreServerPicker
          v-model="filterServers"
          class="products__filter"
          :options="servers"
          :placeholder="t('admin.choose_servers')"
          :aria-label="t('admin.servers')"
          display="comma"
          :maxSelectedLabels="1"
          showClear
          @change="applyFilters"
        />
        <StoreCategoryPicker
          v-model="filterCategories"
          class="products__filter"
          :placeholder="t('admin.choose_categories')"
          :aria-label="t('admin.categories')"
          @item-select="applyFilters"
          @item-unselect="applyFilters"
        />
        <template #end>
          <Select
            :modelValue="sortValue"
            :options="sortOptions"
            optionLabel="label"
            optionValue="value"
            :aria-label="t('admin.sorting')"
            @update:modelValue="setSorting"
          />
        </template>
      </UToolbar>
      <USelectionBar v-if="canBulk" :count="selected.length" :clearLabel="t('admin.clear_selection')" @clear="selected = []">
        <Button v-if="canUpdateMany" :label="t('admin.edit')" icon="pi pi-pencil" text size="small" @click="bulkOpen = true" />
        <Button
          v-if="canExport"
          :label="t('admin.export')"
          icon="pi pi-upload"
          text
          size="small"
          :disabled="table.loading.value"
          @click="exportItems"
        />
        <Button
          v-if="canDeleteMany"
          :label="t('admin.delete')"
          icon="pi pi-trash"
          severity="danger"
          text
          size="small"
          @click="removal.removeMany"
        />
      </USelectionBar>
      <DataTable v-model:selection="selected" v-bind="table.bindings.value" :sortField="sortField" :sortOrder="sortOrder" dataKey="id">
        <template #empty>
          <UEmpty icon="pi pi-shopping-cart" :title="t('common.no_results')" />
        </template>
        <Column v-if="canBulk" selectionMode="multiple" headerStyle="width: 44px" />
        <Column field="name" :header="t('admin.name')" sortable>
          <template #body="{ data }">
            <div class="products__entity">
              <IconAvatar :path="data.icon" shape="square" />
              <div class="products__text">
                <strong class="products__name">{{ data.name }}</strong>
                <span class="u-muted u-num">ID {{ data.id }}</span>
              </div>
            </div>
          </template>
        </Column>
        <Column field="price" :header="t('admin.price')" sortable headerClass="products__money" bodyClass="products__money">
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
        <Column :header="t('admin.visibility')">
          <template #body="{ data }">
            <UStatus :tone="visibilityOf(data).tone" :label="t(visibilityOf(data).label)" />
          </template>
        </Column>
        <Column headerStyle="width: 1%">
          <template #body="{ data }">
            <URowActions :actions="actionsFor(data)" :moreLabel="t('admin.more_actions')" />
          </template>
        </Column>
      </DataTable>
    </UPanel>

    <StoreProductDialog ref="editor" :servers="servers" @saved="refresh" />
    <StoreProductBulkDialog v-model:visible="bulkOpen" :selected="selected" :servers="servers" @done="refresh" />
    <StoreProductImportDialog v-model:visible="importOpen" :servers="servers" @done="refresh" />
    <UIconDialog
      v-model:visible="iconOpen"
      :entity="iconProduct"
      endpoint="/store/products/icon"
      :header="t('admin.product_icon')"
      @changed="refresh"
    />
  </div>
</template>

<script setup lang="ts">
import type { RowAction } from '~/components/ui/RowActions.vue'
import { PRODUCT_VISIBILITY } from '~/constants/status/store'
import { sortTransform } from '~/helpers'
import type { StoreEntity, StoreProductRow, StoreServer } from '~/types/store'

const DEFAULT_SORT = 'id:DESC'
const SORT_FIELDS = ['id', 'name', 'price', 'sale']

const { t } = useI18n()
const { $api, $moment } = useNuxtApp()
const route = useRoute()
const notify = useNotify()
const { money } = useFormat()
const { can, canOn } = usePermissions()

useHead({ title: computed(() => t('admin.products')) })

const filterServers = ref<StoreServer[] | null>(null)
const filterCategories = ref<StoreEntity[] | null>(null)

const table = useLazyTable<StoreProductRow>({
  url: '/store/products',
  sortBy: DEFAULT_SORT,
  params: () => {
    const params: Record<string, string> = {}
    if (filterServers.value?.length) params['filter.servers'] = filterServers.value.map((server) => server.id).join(',')
    if (filterCategories.value?.length) params['filter.categories'] = filterCategories.value.map((category) => category.id).join(',')
    return params
  },
})

const servers = ref<StoreServer[]>([])
const selected = useSelection<StoreProductRow>(table.items)
const editor = ref<{ open: (row?: StoreProductRow | null, defaults?: object) => Promise<void> }>()
const transferMenu = ref()
const bulkOpen = ref(false)
const importOpen = ref(false)
const iconOpen = ref(false)
const iconProduct = ref<StoreProductRow | null>(null)

const canImport = computed(() => can('panel.store.products.import'))
const canExport = computed(() => can('panel.store.products.export'))
const canUpdateMany = computed(() => can('panel.store.products.update.many'))
const canDeleteMany = computed(() => can('panel.store.products.delete.many'))
const canBulk = computed(() => canUpdateMany.value || canDeleteMany.value)

const removal = useBulkRemoval<StoreProductRow>({
  url: '/store/products',
  selected,
  reload: refresh,
  removedKey: 'admin.product_deleted',
  removedManyKey: 'admin.products_deleted',
})

const sortValue = computed(() => table.sortBy.value || DEFAULT_SORT)
const sortField = computed(() => sortValue.value.split(':')[0])
const sortOrder = computed(() => (sortValue.value.split(':')[1] === 'DESC' ? -1 : 1))

const sortOptions = computed(() =>
  SORT_FIELDS.flatMap((field) =>
    ['ASC', 'DESC'].map((direction) => ({
      label: `${field === 'id' ? 'ID' : t(`admin.${field}`)} ${direction === 'ASC' ? '↑' : '↓'}`,
      value: `${field}:${direction}`,
    })),
  ),
)

const transferActions = computed(() => [
  ...(canImport.value
    ? [{ label: t('admin.import'), icon: 'pi pi-download', disabled: table.loading.value, command: () => (importOpen.value = true) }]
    : []),
  ...(canExport.value
    ? [
        {
          label: t('admin.export_selected'),
          icon: 'pi pi-upload',
          disabled: !selected.value.length || table.loading.value,
          command: exportItems,
        },
      ]
    : []),
])

const visibilityOf = (product: StoreProductRow) => PRODUCT_VISIBILITY[product.hidden ? 'hidden' : 'visible']

function actionsFor(product: StoreProductRow): RowAction[] {
  const editable = canOn('panel.store.products.update', product.servers)
  return [
    { key: 'edit', inline: true, label: t('admin.edit'), icon: 'pi pi-pencil', allowed: editable, command: () => openEditor(product) },
    { key: 'icon', label: t('admin.product_icon'), icon: 'pi pi-images', allowed: editable, command: () => openIcon(product) },
    {
      key: 'delete',
      label: t('admin.delete'),
      icon: 'pi pi-trash',
      danger: true,
      allowed: canOn('panel.store.products.delete', product.servers) && !product.important,
      command: () => removal.remove(product),
    },
  ]
}

function openEditor(product: StoreProductRow | null = null) {
  return editor.value?.open(product, { servers: filterServers.value, categories: filterCategories.value })
}

function openIcon(product: StoreProductRow) {
  iconProduct.value = product
  iconOpen.value = true
}

function applyFilters() {
  return table.applySearch()
}

function setSorting(value: string) {
  table.sortBy.value = value
  return table.applySearch()
}

async function refresh() {
  bulkOpen.value = false
  importOpen.value = false
  iconOpen.value = false
  await table.load()
}

async function exportItems() {
  if (!selected.value.length) return
  try {
    const { data } = await $api.post('/store/products/export', { items: selected.value.map((product) => product.id) })
    const link = document.createElement('a')
    link.href = `data:application/zip;base64,${data}`
    link.download = `${selected.value.length}-items.${$moment().format()}.zip`
    link.click()
  } catch (error) {
    notify.error(error)
  }
}

async function openFromQuery() {
  const id = Number(route.query.edit)
  if (!id) return
  await navigateTo({ query: { ...route.query, edit: undefined } }, { replace: true })
  try {
    const row = table.items.value.find((product) => product.id === id) ?? (await $api.get<StoreProductRow>(`/store/products/${id}`)).data
    if (canOn('panel.store.products.update', row.servers)) await editor.value?.open(row)
  } catch {
    notify.warn(t('admin.product_not_found'))
  }
}

watch(() => route.query.edit, openFromQuery)

onMounted(async () => {
  const [, loaded] = await Promise.all([
    table.load(),
    $api
      .get('/servers')
      .then((response) => response.data)
      .catch((error) => notify.error(error)),
  ])
  servers.value = loaded ?? []
  await openFromQuery()
})
</script>

<style scoped>
.products {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.products__filter {
  flex: 0 1 220px;
  min-width: 0;
}

.products__entity {
  display: flex;
  align-items: center;
  gap: 12px;
  min-width: 0;
}

.products__text {
  display: flex;
  flex-direction: column;
  min-width: 0;
}

.products__name {
  color: var(--u-ink);
  font-weight: 600;
  overflow-wrap: anywhere;
}

.products :deep(.products__money) {
  text-align: right;
  white-space: nowrap;
}

.products :deep(.products__money .p-datatable-column-header-content) {
  justify-content: flex-end;
}
</style>
