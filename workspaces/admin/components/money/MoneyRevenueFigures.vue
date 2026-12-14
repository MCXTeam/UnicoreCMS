<template>
  <UFigures>
    <UFigure :label="t('admin.revenue_real')" :value="money(total.real, 'real')" />
    <UFigure :label="t('admin.revenue_virtual')" :value="money(total.virtual, 'virtual')" />
    <UFigure :label="t('admin.revenue_purchases')" :value="String(total.purchases)" />
  </UFigures>
</template>

<script setup lang="ts">
import type { RevenueTotals } from '~/types/money'

defineProps<{ total: RevenueTotals }>()

const { t } = useI18n()
const { money } = useFormat()
</script>
