<template>
  <UPanel flush>
    <UToolbar>
      <SelectButton
        :modelValue="filters.tab"
        :options="tabOptions"
        optionLabel="label"
        optionValue="value"
        :allowEmpty="false"
        :aria-label="t('punishments.title')"
        @update:modelValue="setFilter('tab', $event)"
      >
        <template #option="{ option }">
          <span>{{ option.label }}</span>
          <span class="cases__count u-num">{{ option.count }}</span>
        </template>
      </SelectButton>
      <USearch v-model="search" :placeholder="t('punishments.search')" @search="applySearch" />
      <Select
        :modelValue="filters.category"
        :options="categories"
        optionLabel="label"
        optionValue="value"
        :placeholder="t('punishments.all_categories')"
        :aria-label="t('punishments.category')"
        class="cases__filter"
        @update:modelValue="setFilter('category', $event)"
      />
      <Select
        v-model="scope"
        :options="scopeOptions"
        optionLabel="label"
        :placeholder="t('punishments.scope')"
        :aria-label="t('punishments.scope')"
        showClear
        class="cases__filter"
      />
      <template v-if="canIssue" #end>
        <Button :label="t('punishments.issue')" icon="pi pi-plus" @click="issuing = true" />
      </template>
    </UToolbar>

    <Transition name="u-rise">
      <div v-if="filters.subjectUuid" class="cases__subject">
        <UCallout tone="info">
          <span
            >{{ t('punishments.player_filter') }}: <span class="u-mono">{{ filters.subjectUuid }}</span></span
          >
          <Button text size="small" :label="t('punishments.clear_filter')" @click="filters.subjectUuid = ''" />
        </UCallout>
      </div>
    </Transition>

    <DataTable
      :value="state.result.value.data"
      dataKey="id"
      :loading="state.loading.value"
      lazy
      paginator
      :rows="PUNISHMENT_PAGE_SIZE"
      :totalRecords="state.result.value.meta.totalItems"
      :first="(filters.page - 1) * PUNISHMENT_PAGE_SIZE"
      @page="filters.page = $event.page + 1"
    >
      <template #empty>
        <UTableState
          icon="pi pi-shield"
          :title="t(filters.tab === 'active' ? 'punishments.empty_active' : 'punishments.empty_history')"
          :loading="state.loading.value"
          :loaded="state.loaded.value"
          :failed="state.failed.value"
          :query="filters.search"
          @retry="state.load"
          @reset="resetSearch"
        />
      </template>
      <Column :header="t('players.player')">
        <template #body="{ data }"
          ><span class="cases__player">{{ data.user?.username || data.subjectUuid }}</span></template
        >
      </Column>
      <Column :header="t('punishments.category')">
        <template #body="{ data }">{{ t(data.category === 'ACCOUNT' ? 'punishments.account' : kindLabelKey(data.kind)) }}</template>
      </Column>
      <Column :header="t('punishments.scope')">
        <template #body="{ data }">{{ state.scopeLabel(data.scope) }}</template>
      </Column>
      <Column :header="t('players.reason')">
        <template #body="{ data }"
          ><span class="cases__reason">{{ data.reason }}</span></template
        >
      </Column>
      <Column :header="t('punishments.status')">
        <template #body="{ data }">
          <UStatus
            :tone="statusMetaOf(PUNISHMENT_STATUS, data.status).tone"
            :label="t(statusMetaOf(PUNISHMENT_STATUS, data.status).label)"
          />
          <p v-if="data.desired === 'REVOKED' && data.status === 'ACTIVE'" class="cases__pending">{{ t('punishments.removal_pending') }}</p>
        </template>
      </Column>
      <Column :header="t('players.unban_date')">
        <template #body="{ data }"
          ><span class="u-num">{{ data.expires ? dateTime(data.expires) : t('players.never') }}</span></template
        >
      </Column>
      <Column headerStyle="width: 1%">
        <template #body="{ data }">
          <URowActions
            :actions="[{ key: 'details', inline: true, label: t('punishments.details'), icon: 'pi pi-eye', command: () => open(data) }]"
            :moreLabel="t('admin.more_actions')"
          />
        </template>
      </Column>
    </DataTable>
  </UPanel>

  <PunishmentsCaseDialog v-model:visible="detailsOpen" :state="state" />
  <PunishmentsIssueDialog v-model:visible="issuing" :state="state" />
</template>

<script setup lang="ts">
import { PUNISHMENT_CATEGORIES, PUNISHMENT_PAGE_SIZE, PUNISHMENT_TABS } from '~/constants/punishments'
import { PUNISHMENT_STATUS } from '~/constants/status/punishments'
import type { PunishmentAdmin } from '~/composables/usePunishmentAdmin'
import type { PunishmentFilters, PunishmentScope, PunishmentView } from '~/types/punishments'
import { kindLabelKey, statusMetaOf } from '~/utils/punishments'

defineOptions({ name: 'PunishmentCases' })

const { state } = defineProps<{ state: PunishmentAdmin }>()

const { t } = useI18n()
const { dateTime } = useFormat()
const filters = state.filters

const search = ref(filters.search)
const issuing = ref(false)
const detailsOpen = ref(false)

const canIssue = computed(() => state.options.value.scopes.some((area) => area.issue))

const tabOptions = computed(() =>
  PUNISHMENT_TABS.map((value) => ({ value, label: t(`punishments.${value}`), count: state.result.value.counters[value] })),
)

const categories = computed(() => [
  { value: '', label: t('punishments.all_categories') },
  ...PUNISHMENT_CATEGORIES.map((value) => ({ value, label: t(`punishments.${value.toLowerCase()}`) })),
])

const scopeOptions = computed(() =>
  state.options.value.scopes.filter((area) => area.read).map((area) => ({ ...area, label: state.scopeLabel(area) })),
)

function setFilter<K extends keyof PunishmentFilters>(key: K, value: PunishmentFilters[K]) {
  filters[key] = value
  filters.page = 1
}

function applySearch() {
  filters.search = search.value
  filters.page = 1
}

function resetSearch() {
  search.value = ''
  applySearch()
}

const scope = computed<(PunishmentScope & { label: string }) | null>({
  get: () => scopeOptions.value.find((area) => area.type === filters.scopeType && area.id === filters.scopeId) ?? null,
  set: (area) => {
    filters.scopeType = area?.type || ''
    filters.scopeId = area?.id || ''
    filters.page = 1
  },
})

function open(row: PunishmentView) {
  state.select(row)
  detailsOpen.value = true
}
</script>

<style scoped>
.cases__count {
  margin-left: 8px;
  color: var(--u-ink-2);
}

.cases__filter {
  flex: 0 1 200px;
  min-width: 0;
}

.cases__subject {
  padding: 12px 18px 0;
}

.cases__player {
  font-weight: 600;
}

.cases__reason {
  display: -webkit-box;
  max-width: 28rem;
  overflow: hidden;
  overflow-wrap: anywhere;
  -webkit-box-orient: vertical;
  -webkit-line-clamp: 2;
}

.cases__pending {
  margin-top: 2px;
  color: var(--u-ink-2);
  font-size: var(--u-t-xs);
}
</style>
