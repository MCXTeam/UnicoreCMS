<template>
  <button
    type="button"
    role="tab"
    class="u-metric"
    data-no-scale
    :class="{ 'is-on': selected }"
    :aria-selected="selected"
    :tabindex="selected ? 0 : -1"
    @click="emit('select')"
  >
    <span class="u-metric__label">
      <i v-if="icon" :class="icon" aria-hidden="true" />
      {{ label }}
    </span>
    <span class="u-metric__value">{{ value }}</span>
    <span v-if="delta || hint" class="u-metric__foot">
      <b v-if="delta" class="u-metric__delta" :class="`is-${deltaTone ?? 'neutral'}`">{{ delta }}</b>
      <span v-if="hint">{{ hint }}</span>
    </span>
  </button>
</template>

<script setup lang="ts">
import type { DeltaTone } from '~/types/ui'

defineProps<{
  label: string
  value: string
  delta?: string
  deltaTone?: DeltaTone
  hint?: string
  icon?: string
  selected?: boolean
}>()

const emit = defineEmits<{ select: [] }>()
</script>

<style scoped>
.u-metric {
  position: relative;
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  min-width: 0;
  padding: 16px 18px 18px;
  border: 0;
  border-right: 1px solid var(--u-line);
  background: none;
  color: var(--u-ink);
  font: inherit;
  text-align: left;
  cursor: pointer;
  transition: background var(--u-dur) var(--u-ease);
}

.u-metric:last-child {
  border-right: 0;
}

.u-metric:hover {
  background: var(--u-panel-hover);
}

.u-metric:focus-visible {
  box-shadow: inset var(--u-focus);
}

.u-metric::after {
  content: '';
  position: absolute;
  inset: auto 18px -1px;
  height: 2px;
  border-radius: 2px 2px 0 0;
  background: var(--u-accent-graphic);
  transform: scaleX(0);
  transition: transform var(--u-dur-slow) var(--u-ease);
}

.u-metric.is-on {
  background: var(--u-panel);
}

.u-metric.is-on::after {
  transform: scaleX(1);
}

.u-metric__label {
  display: flex;
  align-items: center;
  gap: 8px;
  color: var(--u-ink-2);
  font-size: var(--u-t-sm);
  transition: color var(--u-dur) var(--u-ease);
}

.u-metric.is-on .u-metric__label {
  color: var(--u-accent-text);
  font-weight: 600;
}

.u-metric__value {
  margin: 6px 0 4px;
  max-width: 100%;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  font-size: var(--u-t-3xl);
  line-height: 1.15;
  font-weight: 650;
  letter-spacing: var(--u-tracking-figure);
  font-variant-numeric: tabular-nums;
}

.u-metric__foot {
  display: flex;
  flex-wrap: wrap;
  gap: 4px;
  color: var(--u-ink-2);
  font-size: var(--u-t-sm);
}

.u-metric__delta {
  font-weight: 600;
}

.u-metric__delta.is-up {
  color: var(--u-ok-text);
}

.u-metric__delta.is-down {
  color: var(--u-danger-text);
}

.u-metric__delta.is-neutral {
  color: var(--u-ink-2);
}

@media (max-width: 640px) {
  .u-metric {
    padding: 14px;
  }

  .u-metric__value {
    font-size: var(--u-t-2xl);
  }
}
</style>
