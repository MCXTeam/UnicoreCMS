<template>
  <span class="u-pill" :class="`is-${tone}`">
    <i v-if="icon" :class="icon" aria-hidden="true" />
    <slot>{{ label }}</slot>
  </span>
</template>

<script setup lang="ts">
import type { PillTone } from '~/types/ui'

defineProps<{ tone: PillTone; label?: string; icon?: string }>()

defineSlots<{ default?: () => unknown }>()
</script>

<style scoped>
.u-pill {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  height: var(--u-h-xs);
  padding: 0 8px;
  border-radius: 999px;
  font-size: var(--u-t-xs);
  font-weight: 600;
  white-space: nowrap;
  transition:
    background var(--u-dur) var(--u-ease),
    color var(--u-dur) var(--u-ease);
}

.u-pill i {
  font-size: 11px;
}

.u-pill.is-done {
  background: var(--u-ok-soft);
  color: var(--u-ok-text);
}

.u-pill.is-wait {
  background: var(--u-warn-soft);
  color: var(--u-warn-text);
}

.u-pill.is-error {
  background: var(--u-danger-soft);
  color: var(--u-danger-text);
}

.u-pill.is-info {
  background: var(--u-info-soft);
  color: var(--u-info-text);
}

.u-pill.is-off {
  background: var(--u-neutral-soft);
  color: var(--u-neutral-text);
}
</style>
