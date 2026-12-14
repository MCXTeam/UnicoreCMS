<template>
  <UPanel flush>
    <MoneyRevenueRange v-model:range="range" :loading="loading" @apply="emit('apply')" />
    <MoneyRevenueFigures v-if="showTotals" :total="report.total" />
    <DataTable :value="items" :loading="loading" dataKey="key">
      <template #empty>
        <UEmpty icon="pi pi-shopping-cart" :title="t('admin.revenue_items_empty')" />
      </template>
      <Column field="name" :header="t('admin.revenue_item_name')" sortable>
        <template #body="{ data }"
          ><strong class="money-item__name">{{ data.name }}</strong></template
        >
      </Column>
      <Column field="typeLabel" :header="t('admin.type')" sortable />
      <Column field="server" :header="t('cabinet.server')" sortable>
        <template #body="{ data }">
          <span v-if="data.server" class="u-mono">{{ data.server }}</span>
          <span v-else class="u-muted">{{ t('admin.revenue_no_server') }}</span>
        </template>
      </Column>
      <Column field="count" :header="t('admin.revenue_items_count')" sortable headerClass="revenue__num" bodyClass="revenue__num u-num" />
      <Column field="real" :header="t('admin.revenue_real')" sortable headerClass="revenue__num" bodyClass="revenue__num">
        <template #body="{ data }"
          ><span class="u-num">{{ money(data.real, 'real') }}</span></template
        >
      </Column>
      <Column field="virtual" :header="t('admin.revenue_virtual')" sortable headerClass="revenue__num" bodyClass="revenue__num">
        <template #body="{ data }"
          ><span class="u-num">{{ money(data.virtual, 'virtual') }}</span></template
        >
      </Column>
    </DataTable>
  </UPanel>
</template>

<script setup lang="ts">
import type { RevenueItemRow, RevenueRange, RevenueReport } from '~/types/money'

defineProps<{ items: RevenueItemRow[]; report: RevenueReport; showTotals: boolean; loading: boolean }>()
const emit = defineEmits<{ apply: [] }>()
const range = defineModel<RevenueRange>('range', { required: true })

const { t } = useI18n()
const { money } = useFormat()
</script>

<style scoped>
.money-item__name {
  color: var(--u-ink);
  font-weight: 600;
}
</style>
