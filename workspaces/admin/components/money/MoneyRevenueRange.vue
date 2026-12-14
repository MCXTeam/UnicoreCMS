<template>
  <UToolbar>
    <div class="money-range__field">
      <label :for="fromId" class="money-range__label">{{ t('admin.date_from') }}</label>
      <DatePicker
        :modelValue="range.from"
        :inputId="fromId"
        :maxDate="range.to ?? undefined"
        dateFormat="dd.mm.yy"
        showIcon
        iconDisplay="input"
        @update:modelValue="change('from', $event)"
      />
    </div>
    <div class="money-range__field">
      <label :for="toId" class="money-range__label">{{ t('admin.date_to') }}</label>
      <DatePicker
        :modelValue="range.to"
        :inputId="toId"
        :minDate="range.from ?? undefined"
        dateFormat="dd.mm.yy"
        showIcon
        iconDisplay="input"
        @update:modelValue="change('to', $event)"
      />
    </div>
    <Button :label="t('admin.apply')" icon="pi pi-search" severity="secondary" :loading="loading" @click="emit('apply')" />
  </UToolbar>
</template>

<script setup lang="ts">
import type { RevenueRange } from '~/types/money'

defineProps<{ loading: boolean }>()
const emit = defineEmits<{ apply: [] }>()
const range = defineModel<RevenueRange>('range', { required: true })

const { t } = useI18n()
const fromId = useId()
const toId = useId()

function change(key: keyof RevenueRange, value: unknown) {
  range.value = { ...range.value, [key]: value instanceof Date ? value : null }
}
</script>

<style scoped>
.money-range__field {
  display: flex;
  align-items: center;
  gap: 8px;
}

.money-range__label {
  color: var(--u-ink-2);
  font-size: var(--u-t-sm);
  white-space: nowrap;
}

.money-range__field :deep(.p-datepicker) {
  width: 168px;
}

@media (max-width: 640px) {
  .money-range__field {
    flex: 1 1 100%;
    justify-content: space-between;
  }
}
</style>
