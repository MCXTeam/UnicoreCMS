<template>
  <div class="grid">
    <div class="col-12">
      <div class="admin-heading">
        <h1>{{ $t('admin.menu_dashboard') }}</h1>
        <a href="https://docs.unicorecms.ru/" target="_blank" rel="noopener noreferrer">
          {{ $t('admin.docs') }} <i class="pi pi-external-link ml-1" />
        </a>
      </div>
      <div class="admin-metrics">
        <div v-if="hasSection('purchases')" class="card mb-0">
          <span>{{ $t('admin.stat_purchases') }}</span>
          <strong>{{ $_.get(stats, 'purchases.count', '...') }}</strong>
          <small
            ><b class="text-primary">+{{ $_.get(stats, 'purchases.days[6].count', '...') }}</b> {{ $t('admin.today') }}</small
          >
        </div>
        <div v-if="hasSection('payments')" class="card mb-0">
          <span>{{ $t('admin.stat_income') }}</span>
          <strong>{{ $utils.formatCurrency('real', $_.get(stats, 'payments.amount', 0)) }}</strong>
          <small
            ><b class="text-primary">+{{ $utils.formatCurrency('real', $_.get(stats, 'payments.months[11].amount', 0)) }}</b>
            {{ $t('admin.this_month') }}</small
          >
        </div>
        <div v-if="hasSection('users')" class="card mb-0">
          <span>{{ $t('admin.menu_users') }}</span>
          <strong>{{ $_.get(stats, 'users.count', '...') }}</strong>
          <small
            ><b class="text-primary">+{{ $_.get(stats, 'users.days[6].count', '...') }}</b> {{ $t('admin.today') }}</small
          >
        </div>
        <div v-if="hasSection('online_records')" class="card mb-0">
          <span>{{ $t('admin.stat_record_online') }}</span>
          <strong>{{ $_.get(stats, 'online_records.amount', '...') }}</strong>
          <small
            ><b class="text-primary">{{ $_.get(stats, 'online_records.days[6].amount', '...') }}</b> {{ $t('admin.today') }}</small
          >
        </div>
      </div>
    </div>
    <div v-if="chartSections.length" class="col-12 xl:col-6 mt-2">
      <div class="card h-full">
        <div class="flex flex-wrap gap-3 justify-content-between align-items-center mb-5">
          <h5 class="mb-0">{{ $t('admin.statistics') }}</h5>
          <SelectButton v-model="chartPeriod" :options="chartPeriods" optionLabel="label" optionValue="value" :allowEmpty="false" />
        </div>
        <Chart class="dashboard-chart" type="bar" :data="barData" :options="barOptions" />
      </div>
    </div>
    <div v-if="hasSection('payments')" class="col-12 xl:col-6 mt-2">
      <div class="card h-full">
        <h5>{{ $t('admin.income_7_days') }}</h5>
        <DataTable
          class="dashboard-income"
          :value="$_.orderBy($_.get(stats, 'payments.days', []), ['date'], ['desc'])"
          :loading="!$_.get(stats, 'payments.days')"
          responsiveLayout="scroll"
        >
          <Column field="date" :header="$t('common.date')" style="width: 35%">
            <template #body="slotProps">
              {{ $moment(slotProps.data.date).format('DD.MM.YYYY (dddd)') }}
            </template>
          </Column>
          <Column field="amount" :header="$t('admin.stat_income')" style="width: 35%">
            <template #body="slotProps">
              <span v-if="slotProps.data.amount > 0" class="text-green-500">
                +{{ $utils.formatCurrency('real', slotProps.data.amount) }}
              </span>
              <span v-else>
                {{ $utils.formatCurrency('real', slotProps.data.amount) }}
              </span>
            </template>
          </Column>
        </DataTable>
      </div>
    </div>
    <div v-if="hasSection('online_records')" class="col-12 mt-2">
      <div class="card h-full">
        <div class="flex justify-content-between align-items-center mb-4">
          <h5>{{ $t('admin.servers_status') }}</h5>
        </div>
        <ul class="list-none p-0 m-0">
          <li
            v-for="online in onlines.servers"
            :key="online.server.id"
            class="flex flex-column md:flex-row md:align-items-center md:justify-content-between mb-4"
          >
            <div>
              <span class="text-900 font-medium mr-2 mb-1 md:mb-0" v-text="online.server.name" />
              <div v-if="online.online" class="mt-1 text-600">
                {{ online.players }}/{{ online.maxplayers }},
                {{ $t('admin.record_line', { record: online.record, today: online.record_today }) }}
              </div>
              <div v-else class="mt-1 text-600">
                {{ $t('panel.offline') }}, {{ $t('admin.record_line', { record: online.record, today: online.record_today }) }}
              </div>
            </div>
          </li>
        </ul>
      </div>
    </div>
    <div class="col-12">
      <ExtensionSlot name="dashboard" />
    </div>
  </div>
</template>

<script>
import Chart from 'primevue/chart'
import { DASHBOARD_CHART_SECTIONS } from '~/constants'
import { useIoStore } from '~/stores/io'
import { useLocale } from '~/composables/useLocale'

export default {
  components: { Chart },
  setup() {
    const ioStore = useIoStore()

    return { ioStore, locale: useLocale() }
  },
  data() {
    return {
      products: null,
      stats: null,
      chartPeriod: 'week',
      barData: {
        labels: [],
        datasets: [],
      },
      barOptions: {
        scales: {
          y: {
            beginAtZero: true,
            ticks: {
              precision: 0,
            },
          },
        },
      },
    }
  },
  watch: {
    chartPeriod() {
      if (this.stats) this.buildChart()
    },
    locale() {
      if (this.stats) this.buildChart()
    },
  },

  computed: {
    onlines() {
      return this.ioStore.serversOnline
    },
    chartSections() {
      return DASHBOARD_CHART_SECTIONS.filter((section) => this.hasSection(section.key))
    },
    chartPeriods() {
      return [
        { label: this.$t('admin.period_week'), value: 'week' },
        { label: this.$t('admin.period_month'), value: 'month' },
        { label: this.$t('admin.period_year'), value: 'year' },
      ]
    },
  },
  async mounted() {
    this.stats = await this.$api.get('/admin/dashboard/stats').then((res) => res.data)
    this.buildChart()

    this.$socket.emit('servers/online', {}, (res) => {
      this.ioStore.setServersOnline(res)
    })
  },
  methods: {
    hasSection(section) {
      return !!this.$_.get(this.stats, section)
    },
    buildChart() {
      const periods = {
        week: { unit: 'day', back: 6, format: 'dddd', key: 'days' },
        month: { unit: 'day', back: 29, format: 'D MMMM', key: 'month' },
        year: { unit: 'month', back: 11, format: 'MMMM', key: 'months' },
      }
      const { unit, back, format, key } = periods[this.chartPeriod]
      const start = this.$moment().subtract(back, unit).startOf(unit)
      const range = Array.from(this.$moment.range(start, this.$moment()).by(unit))

      this.barData.labels = range.map((r) => r.format(format))
      this.barData.datasets = this.chartSections.map((section) => ({
        label: this.$t(section.label),
        data: this.stats[section.key][key].map((stat) => stat[section.field]),
        backgroundColor: section.color,
      }))
    },
  },
}
</script>

<style scoped>
.dashboard-chart :deep(canvas) {
  max-width: 100%;
}
</style>
