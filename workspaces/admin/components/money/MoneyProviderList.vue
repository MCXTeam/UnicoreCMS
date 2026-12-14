<template>
  <UPanel :title="t('admin.payment_gateways_title')" flush>
    <div class="providers__select">
      <Select
        :modelValue="selected"
        :options="providers"
        optionLabel="name"
        optionValue="id"
        :aria-label="t('admin.payment_gateways_title')"
        :disabled="disabled"
        filter
        @update:modelValue="emit('select', $event)"
      >
        <template #option="{ option }">
          <span class="providers__option">
            {{ option.name }}
            <UStatus :tone="statusOf(option).tone" :label="t(statusOf(option).label)" />
          </span>
        </template>
      </Select>
    </div>
    <div class="providers__list" role="group" :aria-label="t('admin.payment_gateways_title')">
      <button
        v-for="provider in providers"
        :key="provider.id"
        type="button"
        class="providers__item"
        :class="{ 'is-selected': selected === provider.id }"
        :aria-pressed="selected === provider.id"
        :disabled="disabled"
        @click="emit('select', provider.id)"
      >
        <span class="providers__name">{{ provider.name }}</span>
        <UStatus :tone="statusOf(provider).tone" :label="t(statusOf(provider).label)" />
      </button>
    </div>
  </UPanel>
</template>

<script setup lang="ts">
import { GATEWAY_STATUS_META } from '~/constants/status/money'
import type { GatewayProvider } from '~/types/money'

defineProps<{ providers: GatewayProvider[]; selected: string; disabled: boolean }>()
const emit = defineEmits<{ select: [id: string] }>()

const { t } = useI18n()

const statusOf = (provider: GatewayProvider) => GATEWAY_STATUS_META[provider.enabled ? 'enabled' : 'disabled']
</script>

<style scoped>
.providers__select {
  display: none;
  padding: 12px 14px;
}

.providers__option {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  width: 100%;
}

.providers__list {
  display: flex;
  flex-direction: column;
  padding: 6px;
}

.providers__item {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  width: 100%;
  min-height: var(--u-h-lg);
  padding: 0 12px;
  border: 0;
  border-radius: var(--u-r-control);
  background: transparent;
  color: var(--u-ink);
  font: inherit;
  text-align: left;
  cursor: pointer;
  transition:
    background var(--u-dur) var(--u-ease),
    color var(--u-dur) var(--u-ease);
}

.providers__item:hover:not(:disabled) {
  background: var(--u-panel-hover);
}

.providers__item.is-selected {
  background: var(--u-accent-soft);
  color: var(--u-accent-text);
  font-weight: 600;
}

.providers__item:disabled {
  cursor: default;
  opacity: 0.6;
}

.providers__name {
  min-width: 0;
  overflow-wrap: anywhere;
}

@media (max-width: 900px) {
  .providers__select {
    display: block;
  }

  .providers__list {
    display: none;
  }
}
</style>
