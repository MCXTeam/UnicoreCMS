<template>
  <div class="donate-periods">
    <UPageHeader :title="t('admin.menu_periods')" :count="loaded ? items.length : undefined">
      <template #actions>
        <UCan perm="panel.donate.periods.create">
          <Button :label="t('admin.create')" icon="pi pi-plus" @click="editor?.open()" />
        </UCan>
      </template>
    </UPageHeader>

    <UPanel flush>
      <UToolbar>
        <USearch v-model="search" />
      </UToolbar>
      <DataTable
        :value="rows"
        :loading="loading"
        paginator
        :rows="DEFAULT_ROWS"
        :rowsPerPageOptions="ROWS_PER_PAGE_OPTIONS"
        :alwaysShowPaginator="false"
        dataKey="id"
      >
        <template #empty>
          <UEmpty icon="pi pi-clock" :title="t('common.no_results')" />
        </template>
        <Column field="id" header="ID" sortable>
          <template #body="{ data }"
            ><span class="u-num">{{ data.id }}</span></template
          >
        </Column>
        <Column field="name" :header="t('admin.name')" sortable>
          <template #body="{ data }"
            ><strong class="donate-periods__name">{{ data.name }}</strong></template
          >
        </Column>
        <Column field="expire" :header="t('admin.time')" sortable>
          <template #body="{ data }">{{ durationOf(data) }}</template>
        </Column>
        <Column field="multiplier" :header="t('admin.multiplier')" sortable>
          <template #body="{ data }"
            ><span class="u-num">x{{ data.multiplier }}</span></template
          >
        </Column>
        <Column headerStyle="width: 1%">
          <template #body="{ data }"><URowActions :actions="actionsFor(data)" :moreLabel="t('admin.more_actions')" /></template>
        </Column>
      </DataTable>
    </UPanel>

    <DonatePeriodDialog ref="editor" @saved="list.load" />
  </div>
</template>

<script setup lang="ts">
import type { RowAction } from '~/components/ui/RowActions.vue'
import { DONATE_URLS } from '~/constants/donate'
import { DEFAULT_ROWS, ROWS_PER_PAGE_OPTIONS } from '~/constants/table'
import type { DonatePeriodRow } from '~/types/donate'

const { t } = useI18n()
const { $utils } = useNuxtApp()

useHead({ title: computed(() => t('admin.menu_periods')) })

const list = useDonateList<DonatePeriodRow>({ url: DONATE_URLS.periods })
const { items, rows, search, loading, loaded } = list

const editor = ref<{ open: (row?: DonatePeriodRow | null) => Promise<void> }>()

const { remove } = useBulkRemoval<DonatePeriodRow>({
  url: DONATE_URLS.periods,
  selected: ref([]),
  reload: list.load,
  removedKey: 'admin.period_deleted',
  removedManyKey: 'admin.period_deleted',
})

const durationOf = (period: DonatePeriodRow) => (period.expire ? $utils.formatDuration(period.expire, 'seconds') : t('admin.forever'))

function actionsFor(period: DonatePeriodRow): RowAction[] {
  return [
    {
      key: 'edit',
      inline: true,
      label: t('admin.edit'),
      icon: 'pi pi-pencil',
      perm: 'panel.donate.periods.update',
      command: () => editor.value?.open(period),
    },
    {
      key: 'delete',
      label: t('admin.delete'),
      icon: 'pi pi-trash',
      danger: true,
      perm: 'panel.donate.periods.delete',
      command: () => remove(period),
    },
  ]
}

onMounted(list.load)
</script>

<style scoped>
.donate-periods {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.donate-periods__name {
  color: var(--u-ink);
  font-weight: 600;
}
</style>
