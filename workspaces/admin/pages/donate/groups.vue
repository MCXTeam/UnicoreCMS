<template>
  <div class="donate-groups">
    <UPageHeader :title="t('admin.menu_donate_groups')" :count="loaded ? items.length : undefined">
      <template #actions>
        <UCan perm="panel.donate.groups.create">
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
          <UEmpty icon="pi pi-star" :title="t('common.no_results')" />
        </template>
        <Column v-if="reorderable" rowReorder headerStyle="width: 44px" />
        <Column v-if="canDeleteMany" selectionMode="multiple" headerStyle="width: 44px" />
        <Column field="name" :header="t('admin.name')">
          <template #body="{ data }">
            <div class="donate-groups__entity">
              <IconAvatar :path="data.icon" />
              <div class="donate-groups__text">
                <strong class="donate-groups__name">{{ data.name }}</strong>
                <span class="u-muted u-mono">{{ data.ingame_id }}</span>
              </div>
            </div>
          </template>
        </Column>
        <Column field="price" :header="t('admin.price')" headerClass="donate-groups__money" bodyClass="donate-groups__money">
          <template #body="{ data }"
            ><span class="u-num">{{ money(data.price) }}</span></template
          >
        </Column>
        <Column field="sale" :header="t('admin.sale')">
          <template #body="{ data }"
            ><span class="u-num">{{ data.sale ? `${data.sale}%` : '—' }}</span></template
          >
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

    <DonateGroupDialog ref="editor" :servers="servers" :periods="periods" :kits="kits" :roles="roles" @saved="refresh" />
    <UIconDialog
      v-model:visible="iconOpen"
      :header="t('admin.group_icon')"
      :entity="iconGroup"
      :endpoint="`${DONATE_URLS.groups}/icon`"
      @changed="refresh"
    />
  </div>
</template>

<script setup lang="ts">
import type { DataTableRowReorderEvent } from 'primevue/datatable'
import type { RowAction } from '~/components/ui/RowActions.vue'
import { DONATE_URLS } from '~/constants/donate'
import { availabilityOf } from '~/constants/status/donate'
import { DEFAULT_ROWS, ROWS_PER_PAGE_OPTIONS } from '~/constants/table'
import type { DonateGroupRow, DonateKitRow, DonatePeriodRow, DonateRole, DonateServer } from '~/types/donate'

const { t } = useI18n()
const { money } = useFormat()
const { can, canOn } = usePermissions()

useHead({ title: computed(() => t('admin.menu_donate_groups')) })

const list = useDonateList<
  DonateGroupRow,
  { servers: DonateServer[]; periods: DonatePeriodRow[]; kits: DonateKitRow[]; roles: DonateRole[] }
>({
  url: DONATE_URLS.groups,
  lookups: {
    servers: DONATE_URLS.servers,
    periods: DONATE_URLS.periods,
    kits: DONATE_URLS.kits,
    roles: { url: DONATE_URLS.roles, optional: true },
  },
})
const { items, rows, search, searching, loading, loaded } = list
const { servers, periods, kits, roles } = list.lookups

const selected = useSelection<DonateGroupRow>(rows)
const editor = ref<{ open: (row?: DonateGroupRow | null) => Promise<void> }>()
const iconOpen = ref(false)
const iconGroup = ref<DonateGroupRow | null>(null)

const canDeleteMany = computed(() => can('panel.donate.groups.delete.many'))
const reorderable = computed(() => can('panel.donate.sort') && !searching.value)

const { remove, removeMany } = useBulkRemoval<DonateGroupRow>({
  url: DONATE_URLS.groups,
  selected,
  reload: list.load,
  removedKey: 'admin.group_deleted',
  removedManyKey: 'admin.groups_deleted',
})

function actionsFor(group: DonateGroupRow): RowAction[] {
  const editable = canOn('panel.donate.groups.update', group.servers)
  return [
    {
      key: 'edit',
      inline: true,
      label: t('admin.edit'),
      icon: 'pi pi-pencil',
      allowed: editable,
      command: () => editor.value?.open(group),
    },
    { key: 'icon', label: t('admin.group_icon'), icon: 'pi pi-images', allowed: editable, command: () => openIcon(group) },
    {
      key: 'delete',
      label: t('admin.delete'),
      icon: 'pi pi-trash',
      danger: true,
      allowed: canOn('panel.donate.groups.delete', group.servers),
      command: () => remove(group),
    },
  ]
}

function openIcon(group: DonateGroupRow) {
  iconGroup.value = group
  iconOpen.value = true
}

function onReorder(event: DataTableRowReorderEvent) {
  return list.reorder(event.value)
}

async function refresh() {
  iconOpen.value = false
  await list.load()
}

onMounted(list.load)
</script>

<style scoped>
.donate-groups {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.donate-groups__entity {
  display: flex;
  align-items: center;
  gap: 12px;
  min-width: 0;
}

.donate-groups__text {
  display: flex;
  flex-direction: column;
  min-width: 0;
}

.donate-groups__name {
  color: var(--u-ink);
  font-weight: 600;
  overflow-wrap: anywhere;
}

.donate-groups :deep(.donate-groups__money) {
  text-align: right;
  white-space: nowrap;
}

.donate-groups :deep(.donate-groups__money .p-datatable-column-header-content) {
  justify-content: flex-end;
}
</style>
