<template>
  <div class="dashboard">
    <UPageHeader :subtitle="today">
      <template #actions>
        <Transition name="u-fade">
          <SelectButton
            v-if="metrics.length"
            v-model="period"
            :options="periodOptions"
            optionLabel="label"
            optionValue="value"
            :allowEmpty="false"
          />
        </Transition>
        <Button
          as="a"
          href="https://docs.unicorecms.ru/"
          target="_blank"
          rel="noopener noreferrer"
          text
          :label="t('admin.docs')"
          icon="pi pi-external-link"
          iconPos="right"
        />
      </template>
    </UPageHeader>

    <UPanel v-if="metrics.length" flush>
      <UMetricBand>
        <UMetric
          v-for="metric in metrics"
          :key="metric.section"
          :label="t(metric.label)"
          :icon="metric.icon"
          :value="metric.value"
          :delta="metric.delta"
          deltaTone="up"
          :hint="t(DASHBOARD_PERIODS[period].lastPointLabel)"
          :selected="metric.section === selected"
          @select="selected = metric.section"
        />
      </UMetricBand>
      <div class="dashboard__chart">
        <Transition name="u-fade" mode="out-in">
          <UBarChart
            v-if="chart.values.some(Boolean)"
            :labels="chart.labels"
            :values="chart.values"
            :format="chart.format"
            :label="chart.label"
          />
          <UEmpty v-else icon="pi pi-chart-bar" :title="t('admin.chart_empty')" />
        </Transition>
      </div>
    </UPanel>
    <UPanel v-else-if="statsLoading" flush>
      <div class="dashboard__loading"><USkeleton v-for="index in 4" :key="index" height="72px" /></div>
    </UPanel>

    <div v-if="hasGridBlocks" class="dashboard__grid">
      <UPanel v-if="canSeeOnline" :title="t('admin.servers_status')" flush>
        <template #header-meta>
          <span v-if="totalOnline !== null" class="u-muted u-num">{{ t('admin.players_online', { count: totalOnline }) }}</span>
        </template>
        <template #actions>
          <Button
            v-if="canOpen('/servers')"
            as="router-link"
            to="/servers"
            text
            size="small"
            :label="t('admin.manage')"
            icon="pi pi-arrow-right"
            iconPos="right"
          />
        </template>
        <TransitionGroup v-if="servers.length" name="u-list" tag="div" class="dashboard__servers">
          <DashboardServerRow v-for="entry in servers" :key="entry.server.id" :entry="entry" />
        </TransitionGroup>
        <UEmpty v-else-if="servers.length === 0 && onlineLoaded" icon="pi pi-server" :title="t('admin.servers_empty')" />
        <div v-else class="dashboard__loading"><USkeleton v-for="index in 3" :key="index" height="40px" /></div>
      </UPanel>

      <div v-if="attentionItems.length || canSeeTopups" class="dashboard__stack">
        <UPanel v-if="attentionItems.length" :title="t('admin.attention_title')" flush>
          <template #header-meta><UPill :tone="attentionItems[0].tone" :label="String(attentionItems.length)" /></template>
          <TransitionGroup name="u-list" tag="div" class="dashboard__attention">
            <UAttentionItem
              v-for="item in attentionItems"
              :key="item.key"
              :tone="item.tone"
              :icon="item.icon"
              :title="item.title"
              :meta="item.meta"
            >
              <template v-if="canOpen(item.path)" #action
                ><Button as="router-link" :to="item.to" size="small" severity="secondary" :label="t('admin.open')"
              /></template>
            </UAttentionItem>
          </TransitionGroup>
        </UPanel>
        <DashboardRecentPayments v-if="canSeeTopups" />
      </div>
    </div>

    <Transition name="u-fade">
      <DashboardLimited v-if="showLimited" />
    </Transition>

    <ExtensionSlot name="dashboard" />
  </div>
</template>

<script setup lang="ts">
import { DASHBOARD_STAT_PERMISSIONS } from 'unicore-common/dashboard'
import { DASHBOARD_METRICS, DASHBOARD_PERIODS, type DashboardPeriod, type DashboardSection } from '~/constants/dashboard'
import { REVENUE_PERMISSIONS } from '~/constants/money'
import type { AttentionEntry } from '~/types/attention'
import { serverDownAttention, sortAttentionItems } from '~/utils/attention'
import { formatCompact } from '~/utils/number'

interface StatPoint {
  date: string
  count: number
  amount: number
}

type StatsSection = Record<'days' | 'month' | 'months', StatPoint[]> & { count: number; amount: number }

const { t } = useI18n()
const { $api, $moment } = useNuxtApp()
const { money } = useFormat()
const notify = useNotify()
const { servers, totalOnline, loaded: onlineLoaded } = useServerOnline()
const { can } = usePermissions()
const canOpen = useRouteAccess()

const canSeeOnline = computed(() => can(DASHBOARD_STAT_PERMISSIONS.online_records))
const canSeeTopups = computed(() => canOpen('/revenue') && can(REVENUE_PERMISSIONS.payments))

const stats = ref<Partial<Record<DashboardSection, StatsSection>> | null>(null)
const statsLoading = ref(true)
const period = ref<DashboardPeriod>('week')
const selected = ref<DashboardSection>('payments')

const today = computed(() => $moment().format('dddd, D MMMM'))

const periodOptions = computed(() =>
  (Object.keys(DASHBOARD_PERIODS) as DashboardPeriod[]).map((value) => ({ value, label: t(DASHBOARD_PERIODS[value].label) })),
)

const seriesOf = (section: DashboardSection) => stats.value?.[section]?.[DASHBOARD_PERIODS[period.value].series] ?? []

const metrics = computed(() =>
  DASHBOARD_METRICS.filter((metric) => stats.value?.[metric.section]).map((metric) => {
    const values = seriesOf(metric.section).map((point) => Number(point[metric.field]) || 0)
    const total = metric.aggregate === 'max' ? Math.max(0, ...values) : values.reduce((sum, value) => sum + value, 0)
    const last = values.at(-1) ?? 0
    const display = (value: number) => (metric.money ? money(value) : value.toLocaleString())

    return { ...metric, value: display(total), delta: (metric.aggregate === 'max' ? '' : '+') + display(last) }
  }),
)

const chart = computed(() => {
  const metric = DASHBOARD_METRICS.find((item) => item.section === selected.value) ?? DASHBOARD_METRICS[0]
  const config = DASHBOARD_PERIODS[period.value]
  const points = seriesOf(metric.section)

  return {
    label: t(metric.label),
    labels: points.map((point) => $moment(point.date).format(config.format)),
    values: points.map((point) => Number(point[metric.field]) || 0),
    format: (value: number, short: boolean) => (short ? formatCompact(value) : metric.money ? money(value) : value.toLocaleString()),
  }
})

const { items: attentionSignals } = useAttention()

const serverDownItems = computed<AttentionEntry[]>(() => (canSeeOnline.value ? serverDownAttention(servers.value, t) : []))

const attentionItems = computed(() => sortAttentionItems<AttentionEntry>([...serverDownItems.value, ...attentionSignals.value]))

const hasStatBlocks = computed(() => canSeeOnline.value || canSeeTopups.value)
const hasGridBlocks = computed(() => hasStatBlocks.value || attentionItems.value.length > 0)

const showLimited = computed(() => !statsLoading.value && !metrics.value.length && !hasStatBlocks.value)

watch(
  metrics,
  (list) => {
    if (list.length && !list.some((metric) => metric.section === selected.value)) selected.value = list[0].section
  },
  { immediate: true },
)

onMounted(async () => {
  try {
    stats.value = await $api.get('/admin/dashboard/stats').then((response) => response.data)
  } catch (error) {
    notify.error(error)
  } finally {
    statsLoading.value = false
  }
})
</script>

<style scoped>
.dashboard {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.dashboard__chart {
  padding: 16px 18px 12px;
}

.dashboard__grid {
  display: grid;
  grid-template-columns: minmax(0, 1.6fr) minmax(0, 1fr);
  gap: 16px;
  align-items: start;
}

.dashboard__grid > :only-child {
  grid-column: 1 / -1;
}

.dashboard__stack {
  display: flex;
  flex-direction: column;
  gap: 16px;
  min-width: 0;
}

.dashboard__servers,
.dashboard__attention {
  position: relative;
}

.dashboard__loading {
  display: grid;
  gap: 12px;
  padding: 18px;
}

@media (max-width: 1100px) {
  .dashboard__grid {
    grid-template-columns: minmax(0, 1fr);
  }
}
</style>
