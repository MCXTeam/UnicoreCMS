<template>
  <div class="logs">
    <UPageHeader :count="table.loaded.value ? table.total.value : undefined" />

    <UPanel flush>
      <UToolbar>
        <USearch v-model="table.search.value" class="logs__search" @search="table.applySearch()" />
        <AutoComplete
          v-model="player"
          class="logs__filter"
          :suggestions="players"
          optionLabel="username"
          dropdown
          forceSelection
          :placeholder="t('admin.logs_player')"
          :aria-label="t('admin.logs_player')"
          @complete="searchPlayers($event.query)"
          @item-select="table.applySearch()"
          @clear="table.applySearch()"
        >
          <template #option="{ option }">
            <div class="logs__player">
              <SkinView2D class="logs__head" :width="16" :height="16" :skin="option.skin" />
              <span>{{ option.username }}</span>
            </div>
          </template>
        </AutoComplete>
        <Select
          v-model="filters.class"
          class="logs__filter"
          :options="classOptions"
          optionLabel="label"
          optionValue="value"
          :placeholder="t('admin.logs_all_classes')"
          :aria-label="t('admin.logs_class')"
          showClear
          @change="table.applySearch()"
        />
        <Select
          v-model="filters.action"
          class="logs__filter"
          :options="actionOptions"
          optionLabel="label"
          optionValue="value"
          :placeholder="t('admin.logs_all_actions')"
          :aria-label="t('admin.logs_action')"
          filter
          showClear
          @change="table.applySearch()"
        />
        <Select
          v-model="filters.status"
          class="logs__filter"
          :options="statusOptions"
          optionLabel="label"
          optionValue="value"
          :placeholder="t('admin.logs_all_statuses')"
          :aria-label="t('admin.logs_status')"
          showClear
          @change="table.applySearch()"
        />
      </UToolbar>
      <DataTable
        :value="table.items.value"
        lazy
        paginator
        :first="table.first.value"
        :rows="table.rows.value"
        :totalRecords="table.total.value"
        :rowsPerPageOptions="ROWS_PER_PAGE_OPTIONS"
        :loading="table.loading.value"
        dataKey="id"
        @page="table.onPage"
        @sort="table.onSort"
      >
        <template #empty>
          <UTableState icon="pi pi-history" :title="t('admin.logs_empty')" v-bind="table.stateBindings.value" />
        </template>
        <Column field="action" :header="t('admin.logs_action')" sortable>
          <template #body="{ data }">
            <strong>{{ actionLabel(data.action) }}</strong>
          </template>
        </Column>
        <Column field="created" :header="t('admin.date')" sortable>
          <template #body="{ data }">
            <span class="u-num logs__date">{{ dateTime(data.created) }}</span>
          </template>
        </Column>
        <Column field="class" :header="t('admin.logs_class')" sortable>
          <template #body="{ data }">
            <UPill :tone="LOG_CLASS_TONE[data.class] ?? 'off'" :label="classLabel(data.class)" />
          </template>
        </Column>
        <Column field="actorName" :header="t('admin.logs_actor')" sortable>
          <template #body="{ data }">{{ data.actorName || t(`audit.actor.${data.actorType}`) }}</template>
        </Column>
        <Column field="targetName" :header="t('admin.logs_target')">
          <template #body="{ data }">
            <SystemLogTarget :log="data" />
          </template>
        </Column>
        <Column :header="t('admin.logs_status')">
          <template #body="{ data }">
            <UStatus :tone="statusOf(data).tone" :label="t(statusOf(data).label)" />
          </template>
        </Column>
        <Column headerStyle="width: 1%">
          <template #body="{ data }">
            <URowActions :actions="actionsFor(data)" :moreLabel="t('admin.more_actions')" />
          </template>
        </Column>
      </DataTable>
      <template #footer>{{ t('admin.logs_retention') }}</template>
    </UPanel>

    <SystemLogDetails v-model:visible="detailsOpen" :log="selected" :actionLabel="selected ? actionLabel(selected.action) : ''" />
  </div>
</template>

<script setup lang="ts">
import type { RowAction } from '~/types/ui'
import { AUDIT_STATUSES } from 'unicore-common/audit'
import { LOG_CLASS_TONE } from '~/constants/logs'
import { LOG_STATUS_META } from '~/constants/status/logs'
import { ROWS_PER_PAGE_OPTIONS } from '~/constants/table'
import type { AuditLog } from '~/types/system'

const { t } = useI18n()
const { dateTime } = useFormat()
const { table, filters, player, players, classOptions, actionOptions, actionLabel, classLabel, searchPlayers, init } = useAuditLog()

const statusOptions = computed(() => AUDIT_STATUSES.map((value) => ({ value, label: t(LOG_STATUS_META[value].label) })))
const statusOf = (log: AuditLog) => LOG_STATUS_META[log.status]
const selected = ref<AuditLog | null>(null)
const detailsOpen = ref(false)

const hasDetails = (log: AuditLog) => Boolean(log.client || log.ip || log.changes || log.meta || log.status === 'failure')

function openDetails(log: AuditLog) {
  selected.value = log
  detailsOpen.value = true
}

const actionsFor = (log: AuditLog): RowAction[] => [
  {
    key: 'details',
    inline: true,
    label: t('admin.logs_details'),
    icon: 'pi pi-info-circle',
    allowed: hasDetails(log),
    command: () => openDetails(log),
  },
]

onMounted(init)
</script>

<style scoped>
.logs {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.logs .logs__search {
  flex: 1 1 220px;
}

.logs__filter {
  flex: 1 1 160px;
  min-width: 0;
}

@media (min-width: 641px) {
  .logs .logs__search {
    max-width: 280px;
  }

  .logs__filter {
    max-width: 200px;
  }
}

.logs__player {
  display: flex;
  align-items: center;
  gap: 8px;
}

.logs__head {
  flex: none;
  width: 16px;
  height: 16px;
  border-radius: 3px;
  overflow: hidden;
  image-rendering: pixelated;
}

.logs__date {
  white-space: nowrap;
}
</style>
