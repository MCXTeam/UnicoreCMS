<template>
  <div class="revenue">
    <UPageHeader :title="t('admin.menu_revenue')" :subtitle="t('admin.revenue_subtitle')">
      <template #actions>
        <UCan :perm="[REVENUE_PERMISSIONS.payments, REVENUE_PERMISSIONS.createPayment]" mode="all">
          <Button :label="t('admin.payments_create')" icon="pi pi-plus" @click="openPaymentDialog" />
        </UCan>
      </template>
    </UPageHeader>

    <Tabs v-if="reports.length" :value="activeReport" lazy @update:value="section = String($event)">
      <TabList>
        <Tab v-for="report in reports" :key="report.key" :value="report.key">
          {{ t(report.label) }}
          <UPill v-if="report.key === 'payments' && payments.table.loaded" tone="off" :label="String(payments.table.total)" />
        </Tab>
      </TabList>
      <TabPanels>
        <TabPanel v-if="canReport" value="servers">
          <MoneyRevenueServers v-model:range="revenue.range" :report="revenue.report" :loading="revenue.loading" @apply="revenue.load" />
        </TabPanel>
        <TabPanel v-if="canItems" value="items">
          <MoneyRevenueItems
            v-model:range="revenue.range"
            :items="revenue.items"
            :report="revenue.report"
            :showTotals="canReport"
            :loading="revenue.loading"
            @apply="revenue.load"
          />
        </TabPanel>
        <TabPanel v-if="canPayments" value="payments">
          <MoneyRevenuePayments :state="payments" @changed="refreshAll" />
        </TabPanel>
        <TabPanel v-if="canPayments" value="top">
          <MoneyRevenueTop :state="payments" />
        </TabPanel>
      </TabPanels>
    </Tabs>
    <UPanel v-else>
      <UEmpty icon="pi pi-lock" :title="t('common.no_results')" />
    </UPanel>

    <MoneyPaymentDialog v-model:visible="paymentDialog" :methods="payments.methods" @created="refreshAll" />
  </div>
</template>

<script setup lang="ts">
import { usePermissions } from '~/composables/useAccess'
import { REVENUE_PERMISSIONS } from '~/constants/money'

const { t } = useI18n()
const { can } = usePermissions()

useHead({ title: computed(() => t('admin.revenue_title')) })

const canReport = computed(() => can(REVENUE_PERMISSIONS.servers))
const canItems = computed(() => can(REVENUE_PERMISSIONS.items))
const canPayments = computed(() => can(REVENUE_PERMISSIONS.payments))

const reports = computed(() => availableReports(can))
const section = ref('')
const activeReport = computed(() => resolveReport(reports.value, section.value))

const revenue = reactive(useMoneyRevenue({ report: () => canReport.value, items: () => canItems.value }))
const payments = reactive(useMoneyPayments())
const paymentDialog = ref(false)

function openPaymentDialog() {
  payments.loadMethods()
  paymentDialog.value = true
}

const refreshAll = () => Promise.all([revenue.load(), canPayments.value ? payments.refresh() : undefined])

onMounted(refreshAll)
</script>

<style scoped>
.revenue {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.revenue :deep(.revenue__num) {
  text-align: right;
  white-space: nowrap;
}

.revenue :deep(.revenue__num .p-datatable-column-header-content) {
  justify-content: flex-end;
}

.revenue :deep(.revenue__total) {
  color: var(--u-ink);
  font-weight: 600;
}
</style>
