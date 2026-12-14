<template>
  <UPanel :title="t('admin.recent_topups')" flush>
    <template #actions>
      <Button as="router-link" to="/revenue" text size="small" :label="t('admin.show_all')" />
    </template>
    <TransitionGroup v-if="items.length" name="u-list" tag="div" class="recent-payments">
      <UListRow
        v-for="payment in items"
        :key="payment.id"
        :to="playerLink(payment.user?.uuid)"
        :title="payment.user?.username ?? '—'"
        :meta="metaOf(payment)"
      >
        <template #end>
          <b class="u-num">{{ money(payment.amount, 'real') }}</b>
        </template>
      </UListRow>
    </TransitionGroup>
    <div v-else-if="pending" class="recent-payments__loading"><USkeleton v-for="index in 3" :key="index" height="40px" /></div>
    <UTableState v-else icon="pi pi-wallet" :title="t('admin.payments_empty')" v-bind="stateBindings" />
  </UPanel>
</template>

<script setup lang="ts">
import type { PaymentRow } from '~/types/money'
import { paymentMethodLabel } from '~/utils/money'

const { t } = useI18n()
const { money, relative } = useFormat()
const { items, loading, loaded, failed, stateBindings, load } = useRecentPayments()

const pending = computed(() => !failed.value && (loading.value || !loaded.value))
const playerLink = usePlayerLink()

const metaOf = (payment: PaymentRow) =>
  [payment.method ? paymentMethodLabel(payment.method, t('admin.payments_method_manual')) : '', relative(payment.created)]
    .filter(Boolean)
    .join(' · ')

onMounted(load)
</script>

<style scoped>
.recent-payments {
  position: relative;
}

.recent-payments__loading {
  display: grid;
  gap: 12px;
  padding: 18px;
}
</style>
