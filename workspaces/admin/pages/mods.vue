<template>
  <div class="mods">
    <UPageHeader :title="t('admin.menu_mods')" :count="table.loaded.value ? table.total.value : undefined">
      <template #actions>
        <UCan perm="panel.mods.create">
          <Button :label="t('admin.create')" icon="pi pi-plus" @click="dialog?.open()" />
        </UCan>
      </template>
    </UPageHeader>

    <UPanel flush>
      <UToolbar>
        <USearch v-model="table.search.value" @submit="table.applySearch()" />
      </UToolbar>
      <USelectionBar v-if="canDeleteMany" :count="selected.length" :clearLabel="t('admin.clear_selection')" @clear="selected = []">
        <Button :label="t('admin.delete')" icon="pi pi-trash" severity="danger" text size="small" @click="removeMany" />
      </USelectionBar>
      <DataTable v-model:selection="selected" v-bind="table.bindings.value" dataKey="id">
        <template #empty>
          <UEmpty icon="pi pi-box" :title="t('common.no_results')" />
        </template>
        <Column v-if="canDeleteMany" selectionMode="multiple" headerStyle="width: 44px" />
        <Column field="id" header="ID" sortable headerStyle="width: 96px">
          <template #body="{ data }"
            ><span class="u-num u-muted">{{ data.id }}</span></template
          >
        </Column>
        <Column field="name" :header="t('admin.name')" sortable>
          <template #body="{ data }">
            <div class="mods__entity">
              <IconAvatar :path="data.icon" shape="square" icon="pi pi-box" />
              <strong class="mods__name">{{ data.name }}</strong>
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

    <ServersModDialog ref="dialog" @saved="table.load()" />
    <UIconDialog
      v-model:visible="iconOpen"
      :entity="iconMod"
      endpoint="/servers/mods/icon"
      :header="t('admin.mod_icon')"
      @changed="table.load()"
    />
  </div>
</template>

<script setup lang="ts">
import type { RowAction } from '~/components/ui/RowActions.vue'
import type { ModRow } from '~/types/servers'

const { t } = useI18n()
const { can } = usePermissions()

useHead({ title: computed(() => t('admin.menu_mods')) })

const table = useLazyTable<ModRow>({ url: '/servers/mods' })
const dialog = ref<{ open: (row?: ModRow | null) => Promise<void> }>()
const selected = useSelection<ModRow>(table.items)
const iconOpen = ref(false)
const iconMod = ref<ModRow | null>(null)

const canDeleteMany = computed(() => can('panel.mods.delete.many'))

function actionsFor(mod: ModRow): RowAction[] {
  return [
    {
      key: 'edit',
      inline: true,
      label: t('admin.edit'),
      icon: 'pi pi-pencil',
      perm: 'panel.mods.update',
      command: () => dialog.value?.open(mod),
    },
    { key: 'icon', label: t('admin.mod_icon'), icon: 'pi pi-images', perm: 'panel.mods.update', command: () => openIcon(mod) },
    {
      key: 'delete',
      label: t('admin.delete'),
      icon: 'pi pi-trash',
      danger: true,
      allowed: can('panel.mods.delete') && !mod.important,
      command: () => remove(mod),
    },
  ]
}

function openIcon(mod: ModRow) {
  iconMod.value = mod
  iconOpen.value = true
}

const { remove, removeMany } = useBulkRemoval<ModRow>({
  url: '/servers/mods',
  selected,
  reload: () => table.load(),
  removedKey: 'admin.mod_deleted',
  removedManyKey: 'admin.mods_deleted',
})

onMounted(() => table.load())
</script>

<style scoped>
.mods {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.mods__entity {
  display: flex;
  align-items: center;
  gap: 12px;
  min-width: 0;
}

.mods__name {
  color: var(--u-ink);
  font-weight: 600;
  overflow-wrap: anywhere;
}
</style>
