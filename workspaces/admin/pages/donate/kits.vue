<template>
  <div class="donate-kits">
    <UPageHeader :title="t('admin.menu_donate_kits')" :count="loaded ? items.length : undefined">
      <template #actions>
        <UCan perm="panel.donate.kits.create">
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
          <UEmpty icon="pi pi-box" :title="t('common.no_results')" />
        </template>
        <Column v-if="reorderable" rowReorder headerStyle="width: 44px" />
        <Column v-if="canDeleteMany" selectionMode="multiple" headerStyle="width: 44px" />
        <Column field="name" :header="t('admin.name')">
          <template #body="{ data }">
            <div class="donate-kits__text">
              <strong class="donate-kits__name">{{ data.name }}</strong>
              <span class="u-muted u-num">ID {{ data.id }}</span>
            </div>
          </template>
        </Column>
        <Column :header="t('admin.servers')">
          <template #body="{ data }"><EntitySummary :items="serversOf(data)" /></template>
        </Column>
        <Column headerStyle="width: 1%">
          <template #body="{ data }"><URowActions :actions="actionsFor(data)" :moreLabel="t('admin.more_actions')" /></template>
        </Column>
      </DataTable>
    </UPanel>

    <DonateKitDialog ref="editor" @saved="list.load" />
    <DonateKitServersDialog v-model:visible="serversOpen" :kit="serversKit" :servers="servers" @changed="list.load" />
  </div>
</template>

<script setup lang="ts">
import type { DataTableRowReorderEvent } from 'primevue/datatable'
import type { RowAction } from '~/components/ui/RowActions.vue'
import { DONATE_URLS } from '~/constants/donate'
import { DEFAULT_ROWS, ROWS_PER_PAGE_OPTIONS } from '~/constants/table'
import type { DonateKitRow, DonateServer } from '~/types/donate'

const { t } = useI18n()
const { can } = usePermissions()

useHead({ title: computed(() => t('admin.menu_donate_kits')) })

const list = useDonateList<DonateKitRow, { servers: DonateServer[] }>({
  url: DONATE_URLS.kits,
  lookups: { servers: DONATE_URLS.servers },
})
const { items, rows, search, searching, loading, loaded } = list
const { servers } = list.lookups

const selected = useSelection<DonateKitRow>(rows)
const editor = ref<{ open: (row?: DonateKitRow | null) => Promise<void> }>()
const serversOpen = ref(false)
const serversKitId = ref<number | null>(null)

const serversKit = computed(() => items.value.find((kit) => kit.id === serversKitId.value) ?? null)
const canDeleteMany = computed(() => can('panel.donate.kits.delete.many'))
const reorderable = computed(() => can('panel.donate.sort') && !searching.value)

const { remove, removeMany } = useBulkRemoval<DonateKitRow>({
  url: DONATE_URLS.kits,
  selected,
  reload: list.load,
  removedKey: 'admin.kit_deleted',
  removedManyKey: 'admin.kits_deleted',
})

const serversOf = (kit: DonateKitRow) => (kit.servers ?? []).map((entry) => entry.server)

function actionsFor(kit: DonateKitRow): RowAction[] {
  return [
    {
      key: 'edit',
      inline: true,
      label: t('admin.edit'),
      icon: 'pi pi-pencil',
      perm: 'panel.donate.kits.update',
      command: () => editor.value?.open(kit),
    },
    {
      key: 'servers',
      label: t('admin.kit_servers'),
      icon: 'pi pi-server',
      perm: 'panel.donate.kits.update',
      command: () => openServers(kit),
    },
    {
      key: 'delete',
      label: t('admin.delete'),
      icon: 'pi pi-trash',
      danger: true,
      perm: 'panel.donate.kits.delete',
      command: () => remove(kit),
    },
  ]
}

function openServers(kit: DonateKitRow) {
  serversKitId.value = kit.id
  serversOpen.value = true
}

function onReorder(event: DataTableRowReorderEvent) {
  return list.reorder(event.value)
}

onMounted(list.load)
</script>

<style scoped>
.donate-kits {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.donate-kits__text {
  display: flex;
  flex-direction: column;
  min-width: 0;
}

.donate-kits__name {
  color: var(--u-ink);
  font-weight: 600;
  overflow-wrap: anywhere;
}
</style>
