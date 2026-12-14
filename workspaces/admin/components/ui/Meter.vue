<template>
  <div
    class="u-meter"
    :class="`is-${resolvedTone}`"
    role="meter"
    :aria-label="label"
    :aria-valuenow="value"
    aria-valuemin="0"
    :aria-valuemax="max"
  >
    <i v-if="resolvedTone !== 'off'" class="u-meter__fill" :style="{ width: `${percent}%` }" />
    <b v-if="markPercent !== null && resolvedTone !== 'off'" class="u-meter__mark" :style="{ left: `${markPercent}%` }" />
  </div>
</template>

<script setup lang="ts">
import type { MeterTone } from '~/types/ui'

const FULL_THRESHOLD = 0.95

const props = defineProps<{
  value: number
  max: number
  mark?: number
  tone?: MeterTone
  label?: string
}>()

const ratio = computed(() => (props.max > 0 ? clamp(props.value / props.max, 0, 1) : 0))
const percent = computed(() => ratio.value * 100)
const markPercent = computed(() =>
  props.mark !== undefined && props.max > 0 ? clamp(props.mark / props.max, 0, 1) * 100 : null,
)
const resolvedTone = computed<MeterTone>(() => props.tone ?? (ratio.value >= FULL_THRESHOLD ? 'warn' : 'ok'))
</script>

<style scoped>
.u-meter {
  position: relative;
  height: 8px;
  border-radius: 999px;
  background: var(--u-accent-track);
}

.u-meter__fill {
  position: absolute;
  inset: 0 auto 0 0;
  border-radius: inherit;
  background: var(--u-accent-graphic);
  transition:
    width var(--u-dur-slow) var(--u-ease),
    background var(--u-dur) var(--u-ease);
}

.u-meter.is-warn .u-meter__fill {
  background: var(--u-warn);
}

.u-meter.is-off {
  background: none;
}

.u-meter.is-off::before {
  content: '';
  position: absolute;
  inset: 3px 0 auto;
  border-top: 2px dashed var(--u-danger);
}

.u-meter__mark {
  position: absolute;
  top: -3px;
  width: 2px;
  height: 14px;
  margin-left: -1px;
  border-radius: 1px;
  background: var(--u-ink-2);
  transition: left var(--u-dur-slow) var(--u-ease);
}
</style>
