<template>
  <div class="donate-permissions">
    <UPageHeader :title="t('admin.menu_donate_permissions')" :count="loaded ? items.length : undefined">
      <template #actions>
        <UCan perm="panel.donate.permissions.create">
          <Button :label="t('admin.create')" icon="pi pi-plus" @click="editor?.open()" />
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
        :value="rows"
        :loading="loading"
        :paginator="!reorderable"
        :rows="DEFAULT_ROWS"
        :rowsPerPageOptions="ROWS_PER_PAGE_OPTIONS"
        :alwaysShowPaginator="false"
        dataKey="id"
        @row-reorder="onReorder"
      >
        <template #empty>
          <UEmpty icon="pi pi-key" :title="t('common.no_results')" />
        </template>
        <Column v-if="reorderable" rowReorder headerStyle="width: 44px" />
        <Column v-if="canDeleteMany" selectionMode="multiple" headerStyle="width: 44px" />
        <Column field="name" :header="t('admin.name')">
          <template #body="{ data }">
            <div class="donate-permissions__text">
              <strong class="donate-permissions__name">{{ data.name }}</strong>
              <span class="u-muted u-num">ID {{ data.id }}</span>
            </div>
          </template>
        </Column>
        <Column field="price" :header="t('admin.price')" headerClass="donate-permissions__money" bodyClass="donate-permissions__money">
          <template #body="{ data }"
            ><span class="u-num">{{ money(data.price) }}</span></template
          >
        </Column>
        <Column field="sale" :header="t('admin.sale')">
          <template #body="{ data }"
            ><span class="u-num">{{ data.sale ? `${data.sale}%` : '—' }}</span></template
          >
        </Column>
        <Column field="type" :header="t('admin.type')">
          <template #body="{ data }">{{ typeLabels[data.type] ?? data.type }}</template>
        </Column>
        <Column :header="t('admin.servers')">
          <template #body="{ data }"><EntitySummary :items="data.servers || []" /></template>
        </Column>
        <Column :header="t('admin.visibility')">
          <template #body="{ data }"><UStatus :tone="availabilityOf(data).tone" :label="t(availabilityOf(data).label)" /></template>
        </Column>
        <Column headerStyle="width: 1%">
          <template #body="{ data }"><URowActions :actions="actionsFor(data)" :moreLabel="t('admin.more_actions')" /></template>
        </Column>
      </DataTable>
    </UPanel>

    <DonatePermissionDialog
      ref="editor"
      :servers="servers"
      :periods="periods"
      :kits="kits"
      :roles="roles"
      :canWeb="canWeb"
      @saved="list.load"
    />
  </div>
</template>

<script setup lang="ts">
import type { DataTableRowReorderEvent } from 'primevue/datatable'
import type { RowAction } from '~/components/ui/RowActions.vue'
import { DONATE_URLS, PERMISSION_TYPES } from '~/constants/donate'
import { availabilityOf } from '~/constants/status/donate'
import { DEFAULT_ROWS, ROWS_PER_PAGE_OPTIONS } from '~/constants/table'
import type { DonateKitRow, DonatePeriodRow, DonatePermissionRow, DonateRole, DonateServer } from '~/types/donate'

const { t } = useI18n()
const { money } = useFormat()
const { can, canOn } = usePermissions()

useHead({ title: computed(() => t('admin.menu_donate_permissions')) })

const list = useDonateList<
  DonatePermissionRow,
  { servers: DonateServer[]; periods: DonatePeriodRow[]; kits: DonateKitRow[]; roles: DonateRole[] }
>({
  url: DONATE_URLS.permissions,
  lookups: {
    servers: DONATE_URLS.servers,
    periods: DONATE_URLS.periods,
    kits: DONATE_URLS.kits,
    roles: { url: DONATE_URLS.roles, optional: true },
  },
})
const { items, rows, search, searching, loading, loaded } = list
const { servers, periods, kits, roles } = list.lookups

const selected = useSelection<DonatePermissionRow>(rows)
const editor = ref<{ open: (row?: DonatePermissionRow | null) => Promise<void> }>()

const canWeb = computed(() => can('panel.donate.permissions.web'))
const canDeleteMany = computed(() => can('panel.donate.permissions.delete.many'))
const reorderable = computed(() => can('panel.donate.sort') && !searching.value)

const typeLabels = computed(() => Object.fromEntries(PERMISSION_TYPES.map((type) => [type.value, t(type.label)])))

const { remove, removeMany } = useBulkRemoval<DonatePermissionRow>({
  url: DONATE_URLS.permissions,
  selected,
  reload: list.load,
  removedKey: 'admin.permission_deleted',
  removedManyKey: 'admin.permissions_deleted',
})

function allowedOn(permission: string, row: DonatePermissionRow) {
  return row.servers?.length ? canOn(permission, row.servers) : canWeb.value
}

function actionsFor(permission: DonatePermissionRow): RowAction[] {
  return [
    {
      key: 'edit',
      inline: true,
      label: t('admin.edit'),
      icon: 'pi pi-pencil',
      allowed: allowedOn('panel.donate.permissions.update', permission),
      command: () => editor.value?.open(permission),
    },
    {
      key: 'delete',
      label: t('admin.delete'),
      icon: 'pi pi-trash',
      danger: true,
      allowed: allowedOn('panel.donate.permissions.delete', permission),
      command: () => remove(permission),
    },
  ]
}

function onReorder(event: DataTableRowReorderEvent) {
  return list.reorder(event.value)
}

onMounted(list.load)
</script>

<style scoped>
.donate-permissions {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.donate-permissions__text {
  display: flex;
  flex-direction: column;
  min-width: 0;
}

.donate-permissions__name {
  color: var(--u-ink);
  font-weight: 600;
  overflow-wrap: anywhere;
}

.donate-permissions :deep(.donate-permissions__money) {
  text-align: right;
  white-space: nowrap;
}

.donate-permissions :deep(.donate-permissions__money .p-datatable-column-header-content) {
  justify-content: flex-end;
}
</style>
