<template>
  <UPanel flush>
    <DataTable :value="state.top" :loading="state.topLoading" dataKey="uuid">
      <template #empty>
        <UEmpty icon="pi pi-trophy" :title="t('admin.payments_top_empty')" />
      </template>
      <Column field="username" :header="t('admin.player')" sortable>
        <template #body="{ data }"><MoneyPlayer :uuid="data.uuid" :username="data.username" /></template>
      </Column>
      <Column field="total" :header="t('admin.payments_total')" sortable headerClass="revenue__num" bodyClass="revenue__num">
        <template #body="{ data }"
          ><strong class="u-num">{{ money(data.total, 'real') }}</strong></template
        >
      </Column>
      <Column field="payments" :header="t('admin.payments_count')" sortable headerClass="revenue__num" bodyClass="revenue__num u-num" />
    </DataTable>
  </UPanel>
</template>

<script setup lang="ts">
import type { MoneyPaymentsState } from '~/composables/useMoneyPayments'

defineProps<{ state: MoneyPaymentsState }>()

const { t } = useI18n()
const { money } = useFormat()
</script>
