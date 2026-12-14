<template>
  <UPanel flush>
    <UToolbar>
      <Select
        class="money-payments__filter"
        :modelValue="state.status"
        :options="statusOptions"
        optionLabel="label"
        optionValue="value"
        :placeholder="t('admin.payments_status')"
        :aria-label="t('admin.payments_status')"
        showClear
        @update:modelValue="state.filterByStatus($event)"
      />
    </UToolbar>
    <DataTable
      :value="state.table.items"
      lazy
      paginator
      :first="state.table.first"
      :rows="state.table.rows"
      :totalRecords="state.table.total"
      :rowsPerPageOptions="ROWS_PER_PAGE_OPTIONS"
      :loading="state.table.loading"
      dataKey="id"
      @page="state.table.onPage"
    >
      <template #empty>
        <UEmpty icon="pi pi-wallet" :title="t('admin.payments_empty')" />
      </template>
      <Column field="created" :header="t('admin.date')">
        <template #body="{ data }"
          ><span class="u-num">{{ dateTime(data.created) }}</span></template
        >
      </Column>
      <Column field="user" :header="t('admin.player')">
        <template #body="{ data }"><MoneyPlayer :uuid="data.user?.uuid" :username="data.user?.username" /></template>
      </Column>
      <Column field="amount" :header="t('admin.amount')" headerClass="revenue__num" bodyClass="revenue__num">
        <template #body="{ data }"
          ><strong class="u-num">{{ money(data.amount, 'real') }}</strong></template
        >
      </Column>
      <Column field="method" :header="t('admin.payments_method')">
        <template #body="{ data }">{{ paymentMethodLabel(data.method, t('admin.payments_method_manual')) }}</template>
      </Column>
      <Column field="status" :header="t('admin.payments_status')">
        <template #body="{ data }"
          ><UStatus
            :tone="PAYMENT_STATUS_META[data.status as PaymentStatus].tone"
            :label="t(PAYMENT_STATUS_META[data.status as PaymentStatus].label)"
        /></template>
      </Column>
      <Column headerStyle="width: 1%">
        <template #body="{ data }"><URowActions :actions="actionsFor(data)" :moreLabel="t('admin.more_actions')" /></template>
      </Column>
    </DataTable>
  </UPanel>
</template>

<script setup lang="ts">
import { PAYMENT_STATUSES, type PaymentStatus } from 'unicore-common/payments'
import type { RowAction } from '~/components/ui/RowActions.vue'
import { REVENUE_PERMISSIONS } from '~/constants/money'
import { ROWS_PER_PAGE_OPTIONS } from '~/constants/table'
import { PAYMENT_STATUS_META } from '~/constants/status/money'
import type { PaymentRow } from '~/types/money'
import type { MoneyPaymentsState } from '~/composables/useMoneyPayments'

const props = defineProps<{ state: MoneyPaymentsState }>()
const emit = defineEmits<{ changed: [] }>()

const { t } = useI18n()
const { dateTime, money } = useFormat()
const confirm = useConfirmAction()

const statusOptions = computed(() => PAYMENT_STATUSES.map((value) => ({ value, label: t(PAYMENT_STATUS_META[value].label) })))

function actionsFor(payment: PaymentRow): RowAction[] {
  return [
    {
      key: 'complete',
      inline: true,
      label: t('admin.payments_complete'),
      icon: 'pi pi-check',
      perm: REVENUE_PERMISSIONS.createPayment,
      allowed: payment.status !== 'paid' && props.state.completing === null,
      command: () => completeWithConfirm(payment),
    },
  ]
}

function completeWithConfirm(payment: PaymentRow) {
  confirm.ask({
    header: t('admin.payments_complete'),
    message: t('admin.payments_complete_confirm'),
    acceptLabel: t('admin.payments_complete'),
    accept: async () => {
      if (await props.state.complete(payment)) emit('changed')
    },
  })
}
</script>

<style scoped>
.money-payments__filter {
  flex: 0 1 220px;
  min-width: 0;
}
</style>
