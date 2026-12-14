<template>
  <UPanel flush>
    <MoneyRevenueRange v-model:range="range" :loading="loading" @apply="emit('apply')" />
    <MoneyRevenueFigures :total="report.total" />
    <DataTable :value="report.rows" :loading="loading" dataKey="server">
      <template #empty>
        <UEmpty icon="pi pi-server" :title="t('admin.revenue_empty')" />
      </template>
      <Column field="name" :header="t('cabinet.server')" sortable footerClass="revenue__total" :footer="t('admin.revenue_total')">
        <template #body="{ data }">
          <div v-if="data.server" class="money-server">
            <strong class="money-server__name">{{ data.name }}</strong>
            <span class="u-mono u-muted">{{ data.server }}</span>
          </div>
          <span v-else class="u-muted">{{ t('admin.revenue_no_server') }}</span>
        </template>
      </Column>
      <Column
        field="real"
        :header="t('admin.revenue_real')"
        sortable
        headerClass="revenue__num"
        bodyClass="revenue__num"
        footerClass="revenue__num revenue__total"
        :footer="money(report.total.real, 'real')"
      >
        <template #body="{ data }"
          ><span class="u-num">{{ money(data.real, 'real') }}</span></template
        >
      </Column>
      <Column
        field="virtual"
        :header="t('admin.revenue_virtual')"
        sortable
        headerClass="revenue__num"
        bodyClass="revenue__num"
        footerClass="revenue__num revenue__total"
        :footer="money(report.total.virtual, 'virtual')"
      >
        <template #body="{ data }"
          ><span class="u-num">{{ money(data.virtual, 'virtual') }}</span></template
        >
      </Column>
      <Column
        field="purchases"
        :header="t('admin.revenue_purchases')"
        sortable
        headerClass="revenue__num"
        bodyClass="revenue__num u-num"
        footerClass="revenue__num revenue__total u-num"
        :footer="String(report.total.purchases)"
      />
      <Column
        v-for="column in REVENUE_TOTAL_COLUMNS"
        :key="column.field"
        :field="column.field"
        :header="t(column.label)"
        sortable
        headerClass="revenue__num"
        bodyClass="revenue__num u-num"
        footerClass="revenue__num revenue__total u-num"
        :footer="String(report.total[column.field])"
      />
    </DataTable>
  </UPanel>
</template>

<script setup lang="ts">
import { REVENUE_TOTAL_COLUMNS } from '~/constants/money'
import type { RevenueRange, RevenueReport } from '~/types/money'

defineProps<{ report: RevenueReport; loading: boolean }>()
const emit = defineEmits<{ apply: [] }>()
const range = defineModel<RevenueRange>('range', { required: true })

const { t } = useI18n()
const { money } = useFormat()
</script>

<style scoped>
.money-server {
  display: flex;
  flex-direction: column;
  min-width: 0;
}

.money-server__name {
  color: var(--u-ink);
  font-weight: 600;
}
</style>
