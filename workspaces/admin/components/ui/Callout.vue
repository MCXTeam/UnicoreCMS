<template>
  <div class="u-callout" :class="`is-${tone}`" :role="tone === 'danger' ? 'alert' : 'note'">
    <i :class="icon ?? DEFAULT_ICONS[tone]" aria-hidden="true" />
    <div class="u-callout__text"><slot /></div>
  </div>
</template>

<script setup lang="ts">
import type { CalloutTone } from '~/types/ui'

const DEFAULT_ICONS: Record<CalloutTone, string> = {
  info: 'pi pi-info-circle',
  warn: 'pi pi-exclamation-triangle',
  danger: 'pi pi-times-circle',
  ok: 'pi pi-check-circle',
}

defineProps<{ tone: CalloutTone; icon?: string }>()

defineSlots<{ default?: () => unknown }>()
</script>

<style scoped>
.u-callout {
  display: flex;
  gap: 10px;
  padding: 12px 14px;
  border-radius: var(--u-r-control);
  font-size: var(--u-t-sm);
  line-height: 1.45;
}

.u-callout i {
  flex: none;
  margin-top: 2px;
}

.u-callout__text {
  min-width: 0;
  overflow-wrap: anywhere;
}

.u-callout.is-info {
  background: var(--u-info-soft);
  color: var(--u-info-text);
}

.u-callout.is-warn {
  background: var(--u-warn-soft);
  color: var(--u-warn-text);
}

.u-callout.is-danger {
  background: var(--u-danger-soft);
  color: var(--u-danger-text);
}

.u-callout.is-ok {
  background: var(--u-ok-soft);
  color: var(--u-ok-text);
}
</style>
