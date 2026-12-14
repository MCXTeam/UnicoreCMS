<template>
  <div class="categories">
    <UPageHeader :count="table.loaded.value ? table.total.value : undefined">
      <template #actions>
        <UCan perm="panel.store.categories.create">
          <Button :label="t('admin.create')" icon="pi pi-plus" @click="editor?.open()" />
        </UCan>
      </template>
    </UPageHeader>

    <UPanel flush>
      <UToolbar>
        <USearch v-model="table.search.value" @search="table.applySearch()" />
      </UToolbar>
      <USelectionBar v-if="canDeleteMany" :count="selected.length" :clearLabel="t('admin.clear_selection')" @clear="selected = []">
        <Button :label="t('admin.delete')" icon="pi pi-trash" severity="danger" text size="small" @click="removal.removeMany" />
      </USelectionBar>
      <DataTable v-model:selection="selected" v-bind="table.bindings.value" dataKey="id">
        <template #empty>
          <UTableState icon="pi pi-tags" v-bind="table.stateBindings.value" />
        </template>
        <Column v-if="canDeleteMany" selectionMode="multiple" headerStyle="width: 44px" />
        <Column field="id" header="ID" sortable headerStyle="width: 120px">
          <template #body="{ data }"
            ><span class="u-num u-muted">{{ data.id }}</span></template
          >
        </Column>
        <Column field="name" :header="t('admin.name')" sortable>
          <template #body="{ data }">
            <div class="categories__entity">
              <IconAvatar :path="data.icon" />
              <strong class="categories__name">{{ data.name }}</strong>
            </div>
          </template>
        </Column>
        <Column headerStyle="width: 1%">
          <template #body="{ data }">
            <URowActions :actions="actionsFor(data)" :moreLabel="t('admin.more_actions')" />
          </template>
        </Column>
      </DataTable>
    </UPanel>

    <StoreCategoryDialog ref="editor" @saved="table.load" />
    <UIconDialog
      v-model:visible="iconOpen"
      :entity="iconCategory"
      endpoint="/store/categories/icon"
      :header="t('admin.category_icon')"
      @changed="table.load"
    />
  </div>
</template>

<script setup lang="ts">
import { ENTITY_LOOKUP_LIMIT, QUERY_KEYS } from '~/constants/query-actions'
import type { RowAction } from '~/types/ui'
import type { StoreCategoryRow } from '~/types/store'

const { t } = useI18n()
const { $api } = useNuxtApp()
const { can } = usePermissions()

const table = useLazyTable<StoreCategoryRow>({ url: '/store/categories' })

const selected = useSelection<StoreCategoryRow>(table.items)
const editor = ref<{ open: (row?: StoreCategoryRow | null) => Promise<void> }>()
const iconOpen = ref(false)
const iconCategory = ref<StoreCategoryRow | null>(null)

const canDeleteMany = computed(() => can('panel.store.categories.delete.many'))

const removal = useBulkRemoval({
  url: '/store/categories',
  selected,
  reload: table.load,
  removedKey: 'admin.category_deleted',
  removedManyKey: 'admin.categories_deleted',
})

function actionsFor(category: StoreCategoryRow): RowAction[] {
  return [
    {
      key: 'edit',
      inline: true,
      label: t('admin.edit'),
      icon: 'pi pi-pencil',
      perm: 'panel.store.categories.update',
      command: () => editor.value?.open(category),
    },
    {
      key: 'icon',
      label: t('admin.category_icon'),
      icon: 'pi pi-images',
      perm: 'panel.store.categories.update',
      command: () => openIcon(category),
    },
    {
      key: 'delete',
      label: t('admin.delete'),
      icon: 'pi pi-trash',
      danger: true,
      perm: 'panel.store.categories.delete',
      allowed: !category.important,
      command: () => removal.remove(category),
    },
  ]
}

function openIcon(category: StoreCategoryRow) {
  iconCategory.value = category
  iconOpen.value = true
}

async function openFromQuery(value: string) {
  const id = Number(value)
  const category =
    table.items.value.find((row) => row.id === id) ??
    (await $api
      .get<{ data: StoreCategoryRow[] }>('/store/categories', { params: { search: id, page: 1, limit: ENTITY_LOOKUP_LIMIT } })
      .then((response) => response.data.data.find((row) => row.id === id))
      .catch(() => undefined))
  if (!category || !can('panel.store.categories.update')) return false
  await editor.value?.open(category)
}

useQueryAction(QUERY_KEYS.edit, openFromQuery, table.loaded)

onMounted(table.load)
</script>

<style scoped>
.categories {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.categories__entity {
  display: flex;
  align-items: center;
  gap: 12px;
  min-width: 0;
}

.categories__name {
  color: var(--u-ink);
  font-weight: 600;
  overflow-wrap: anywhere;
}
</style>
