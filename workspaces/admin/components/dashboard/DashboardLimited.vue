<template>
  <div class="dashboard-limited">
    <UPanel v-if="canSearchPlayers" :title="t('admin.dashboard_player_search')">
      <USearch v-model="query" fluid :placeholder="t('admin.dashboard_player_search')" @submit="findPlayer" />
    </UPanel>
    <UPanel :title="t('admin.dashboard_sections')" :subtitle="items.length ? t('admin.dashboard_limited_hint') : undefined" flush>
      <UEmpty v-if="!items.length" icon="pi pi-lock" :title="t('admin.dashboard_limited_hint')" />
      <UListRow v-for="item in items" :key="item.to" :to="item.to" :title="t(item.label)">
        <template #leading><i :class="item.icon" aria-hidden="true" /></template>
      </UListRow>
    </UPanel>
  </div>
</template>

<script setup lang="ts">
import { QUERY_KEYS } from '~/constants/query-actions'

const { t } = useI18n()
const navigation = useNavigation()
const canOpen = useRouteAccess()

const query = ref('')

const items = computed(() => navigation.value.flatMap((group) => group.items).filter((item) => item.to !== '/'))
const canSearchPlayers = computed(() => canOpen('/users'))

function findPlayer() {
  const search = query.value.trim()
  if (search) navigateTo({ path: '/users', query: { [QUERY_KEYS.search]: search } })
}
</script>

<style scoped>
.dashboard-limited {
  display: flex;
  flex-direction: column;
  gap: 16px;
  max-width: 640px;
}

.dashboard-limited i {
  width: 18px;
  text-align: center;
  color: var(--u-ink-2);
}
</style>
