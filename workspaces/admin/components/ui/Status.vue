<template>
  <span class="u-status" :class="`is-${tone}`">
    <i class="u-status__icon" :class="icon ?? STATUS_TONE_ICON[tone]" aria-hidden="true" />
    <span class="u-status__label"
      ><slot>{{ label }}</slot></span
    >
  </span>
</template>

<script setup lang="ts">
import { STATUS_TONE_ICON } from '~/constants/status/tone'
import type { StatusTone } from '~/types/ui'

defineProps<{ tone: StatusTone; label?: string; icon?: string }>()

defineSlots<{ default?: () => unknown }>()
</script>

<style scoped>
.u-status {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  max-width: 100%;
  color: var(--u-ink);
  font-size: var(--u-t-sm);
  font-weight: 500;
  white-space: nowrap;
  transition: color var(--u-dur) var(--u-ease);
}

.u-status__label {
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
}

.u-status__icon {
  flex: none;
  font-size: 13px;
  transition: color var(--u-dur) var(--u-ease);
}

.u-status.is-done .u-status__icon {
  color: var(--u-ok);
}

.u-status.is-wait .u-status__icon,
.u-status.is-active .u-status__icon {
  color: var(--u-warn);
}

.u-status.is-progress .u-status__icon,
.u-status.is-new .u-status__icon {
  color: var(--u-info);
}

.u-status.is-progress .u-status__icon {
  animation: u-status-spin 1.6s linear infinite;
}

.u-status.is-error .u-status__icon {
  color: var(--u-danger);
}

.u-status.is-off {
  color: var(--u-ink-2);
}

.u-status.is-off .u-status__icon {
  color: var(--u-neutral);
}

@keyframes u-status-spin {
  to {
    transform: rotate(360deg);
  }
}

@media (prefers-reduced-motion: reduce) {
  .u-status.is-progress .u-status__icon {
    animation: none;
  }
}
</style>
