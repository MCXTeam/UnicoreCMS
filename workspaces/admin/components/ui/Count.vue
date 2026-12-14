<template>
  <span class="u-count" :class="[`is-${tone}`, `is-${surface}`]" aria-hidden="true">{{ shown }}</span>
</template>

<script setup lang="ts">
import { ATTENTION_COUNT_MAX } from '~/constants/attention'
import type { AttentionTone } from '~/types/ui'

const props = withDefaults(defineProps<{ value: number; tone: AttentionTone; surface?: 'canvas' | 'shell' }>(), { surface: 'canvas' })

const shown = computed(() => (props.value > ATTENTION_COUNT_MAX ? `${ATTENTION_COUNT_MAX}+` : props.value))
</script>

<style scoped>
.u-count {
  flex: none;
  display: inline-grid;
  place-items: center;
  min-width: var(--u-h-2xs);
  height: var(--u-h-2xs);
  padding: 0 6px;
  border-radius: 999px;
  font-size: var(--u-t-xs);
  font-weight: 600;
  font-variant-numeric: tabular-nums;
  line-height: 1;
  background: var(--u-count-bg);
  color: var(--u-count-ink);
  transition:
    background var(--u-dur) var(--u-ease),
    color var(--u-dur) var(--u-ease);
}

.u-count.is-canvas.is-error {
  --u-count-bg: var(--u-danger-soft);
  --u-count-ink: var(--u-danger-text);
}

.u-count.is-canvas.is-wait {
  --u-count-bg: var(--u-warn-soft);
  --u-count-ink: var(--u-warn-text);
}

.u-count.is-canvas.is-info {
  --u-count-bg: var(--u-info-soft);
  --u-count-ink: var(--u-info-text);
}

.u-count.is-shell.is-error {
  --u-count-bg: var(--u-shell-danger-soft);
  --u-count-ink: var(--u-shell-danger);
}

.u-count.is-shell.is-wait {
  --u-count-bg: var(--u-shell-warn-soft);
  --u-count-ink: var(--u-shell-warn);
}

.u-count.is-shell.is-info {
  --u-count-bg: var(--u-shell-raised);
  --u-count-ink: var(--u-shell-info);
}
</style>
