<template>
  <div class="admin-heading">
    <div class="admin-actions">
      <Button v-for="tab in ['active', 'history']" :key="tab" :outlined="filters.tab !== tab" :aria-pressed="filters.tab === tab" @click="filters.tab = tab; filters.page = 1">{{ $t(`punishments.${tab}`) }} ({{ state.result.value.counters[tab] }})</Button>
    </div>
    <Button v-if="state.options.value.scopes.some((area: Scope) => area.issue)" :label="$t('punishments.issue')" icon="pi pi-plus" @click="issuing = true" />
  </div>
  <div class="admin-filters">
    <InputText v-model="search" :placeholder="$t('punishments.search')" :aria-label="$t('punishments.search')" @keydown.enter="filters.search = search; filters.page = 1" />
    <Button
      class="md:hidden"
      severity="secondary"
      outlined
      icon="pi pi-filter"
      :aria-expanded="expanded"
      :label="$t('store.filters') + (filterCount ? ' · ' + filterCount : '')"
      @click="expanded = !expanded"
    />
    <div class="case-options md:flex" :class="{ hidden: !expanded }">
      <Select v-model="filters.category" :placeholder="$t('punishments.all_categories')" :options="categories" optionLabel="label" optionValue="value" :aria-label="$t('punishments.category')" @change="filters.page = 1" />
      <Select v-model="scope" :options="scopeOptions" optionLabel="label" :placeholder="$t('punishments.scope')" :aria-label="$t('punishments.scope')" showClear @change="filterScope" />
    </div>
  </div>
  <Message v-if="filters.subjectUuid" severity="info" :closable="false">{{ $t('punishments.player_filter') }}: {{ filters.subjectUuid }} <Button text :label="$t('punishments.clear_filter')" @click="filters.subjectUuid = ''" /></Message>
  <DataTable :value="state.result.value.data" dataKey="id" :loading="state.loading.value" lazy paginator :rows="25" :totalRecords="state.result.value.meta.totalItems" :first="(filters.page - 1) * 25" @page="filters.page = $event.page + 1" :tableStyle="{ minWidth: '42rem' }">
    <Column :header="$t('players.player')"><template #body="{ data }">{{ data.user?.username || data.subjectUuid }}</template></Column>
    <Column :header="$t('punishments.category')"><template #body="{ data }">{{ $t(data.category === 'ACCOUNT' ? 'punishments.account' : `cabinet.punishment_kind_${data.kind}`) }}</template></Column>
    <Column :header="$t('punishments.scope')"><template #body="{ data }">{{ state.scopeLabel(data.scope) }}</template></Column>
    <Column :header="$t('players.reason')"><template #body="{ data }"><span class="punishments-reason">{{ data.reason }}</span></template></Column>
    <Column :header="$t('punishments.status')"><template #body="{ data }"><Tag :value="$t(`cabinet.punishment_status_${data.status}`)" :severity="data.status === 'ACTIVE' ? 'warn' : 'secondary'" /><p v-if="data.desired === 'REVOKED' && data.status === 'ACTIVE'">{{ $t('punishments.removal_pending') }}</p></template></Column>
    <Column :header="$t('players.unban_date')"><template #body="{ data }">{{ data.expires ? $moment(data.expires).format('DD.MM.YYYY, HH:mm') : $t('players.never') }}</template></Column>
    <Column><template #body="{ data }"><Button text :label="$t('punishments.details')" @click="selected = data" /></template></Column>
    <template #empty>{{ $t('common.no_results') }}</template>
  </DataTable>
  <PunishmentsCaseDialog v-if="selected" :key="selected.id" :state="state" @close="selected = null" />
  <PunishmentsIssueDialog v-if="issuing" :state="state" @close="issuing = false" />
</template>

<script setup lang="ts">
defineOptions({ name: 'PunishmentCases' })
const { state } = defineProps<{ state: ReturnType<typeof usePunishmentAdmin> }>()
const { $t } = useNuxtApp()
const filters = state.filters
const selected = state.selected
const search = ref(filters.search)
type Scope = { type: string; id: string; issue: boolean; read: boolean }
const scope = ref<Scope | null>(null)
const issuing = ref(false)
const expanded = ref(false)
const filterCount = computed(() => Number(!!scope.value) + Number(!!filters.category))
const categories = computed(() => [{ value: '', label: $t('punishments.all_categories') }, { value: 'GAME', label: $t('punishments.game') }, { value: 'ACCOUNT', label: $t('punishments.account') }])
const scopeOptions = computed(() => state.options.value.scopes.filter((area: Scope) => area.read).map((area: Scope) => ({ ...area, label: state.scopeLabel(area) })))
function filterScope() { filters.scopeType = scope.value?.type || ''; filters.scopeId = scope.value?.id || ''; filters.page = 1 }
</script>

<style scoped>
.case-options {
  display: flex;
  flex: 2 1 24rem;
  flex-wrap: wrap;
  gap: var(--ui-space-2);
}
.case-options > * { flex: 1 1 11rem; min-width: 0; }
</style>
