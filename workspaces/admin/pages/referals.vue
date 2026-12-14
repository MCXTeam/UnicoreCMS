<template>
  <div class="referals">
    <UPageHeader :title="t('admin.referals_title')" :count="table.loaded.value ? table.total.value : undefined">
      <template #actions>
        <UCan perm="panel.referals.create">
          <Button :label="t('admin.create')" icon="pi pi-plus" @click="openDialog()" />
        </UCan>
      </template>
    </UPageHeader>

    <UPanel flush>
      <UToolbar>
        <USearch v-model="table.search.value" @submit="table.applySearch()" />
      </UToolbar>
      <DataTable v-bind="table.bindings.value" dataKey="userUuid">
        <template #empty>
          <UEmpty icon="pi pi-share-alt" :title="t('admin.referals_empty')" />
        </template>
        <Column field="user.username" :header="t('admin.referal_player')" sortable>
          <template #body="{ data }"><ReferalsPlayer :player="data.user" /></template>
        </Column>
        <Column field="inviter.username" :header="t('admin.referal_inviter')" sortable>
          <template #body="{ data }"><ReferalsPlayer :player="data.inviter" /></template>
        </Column>
        <Column field="rewarded" :header="t('admin.referal_rewarded')" sortable>
          <template #body="{ data }">
            <UPill :tone="data.rewarded ? 'done' : 'off'" :label="t(data.rewarded ? 'admin.yes' : 'admin.no')" />
          </template>
        </Column>
        <Column headerStyle="width: 1%">
          <template #body="{ data }">
            <URowActions :actions="actionsFor(data)" :moreLabel="t('admin.more_actions')" />
          </template>
        </Column>
      </DataTable>
    </UPanel>

    <ReferalsDialog v-model:visible="dialog" :source="editing" @saved="table.load()" />
  </div>
</template>

<script setup lang="ts">
import type { RowAction } from '~/components/ui/RowActions.vue'
import type { ReferalRow } from '~/types/referals'

const { t } = useI18n()

useHead({ title: computed(() => t('admin.menu_referals')) })

const table = useLazyTable<ReferalRow>({ url: '/admin/referals' })
const removal = useBulkRemoval<ReferalRow>({
  url: '/admin/referals',
  key: (row) => row.userUuid,
  reload: table.load,
  removedKey: 'admin.referal_deleted',
  confirmMessage: (row) => t('admin.referal_remove_confirm', { name: row.user?.username ?? '' }),
})
const dialog = ref(false)
const editing = ref<ReferalRow | null>(null)

function openDialog(row: ReferalRow | null = null) {
  editing.value = row
  dialog.value = true
}

function actionsFor(row: ReferalRow): RowAction[] {
  return [
    {
      key: 'edit',
      inline: true,
      label: t('admin.edit'),
      icon: 'pi pi-pencil',
      perm: 'panel.referals.update',
      command: () => openDialog(row),
    },
    {
      key: 'delete',
      label: t('admin.delete'),
      icon: 'pi pi-trash',
      danger: true,
      perm: 'panel.referals.delete',
      command: () => removal.remove(row),
    },
  ]
}

onMounted(table.load)
</script>

<style scoped>
.referals {
  display: flex;
  flex-direction: column;
  gap: 20px;
}
</style>
