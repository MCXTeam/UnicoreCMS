<template>
  <div class="u-attn">
    <span class="u-attn__icon" :class="`is-${tone}`"><i :class="icon" aria-hidden="true" /></span>
    <div class="u-attn__main">
      <div class="u-attn__title">{{ title }}</div>
      <div v-if="meta" class="u-attn__meta">{{ meta }}</div>
    </div>
    <div v-if="$slots.action" class="u-attn__action">
      <slot name="action" />
    </div>
  </div>
</template>

<script setup lang="ts">
import type { AttentionTone } from '~/types/ui'

defineProps<{ tone: AttentionTone; icon: string; title: string; meta?: string }>()

defineSlots<{ action?: () => unknown }>()
</script>

<style scoped>
.u-attn {
  display: flex;
  align-items: flex-start;
  gap: 12px;
  padding: 12px 18px;
  border-bottom: 1px solid var(--u-line);
}

.u-attn:last-child {
  border-bottom: 0;
}

.u-attn__icon {
  flex: none;
  display: grid;
  place-items: center;
  width: 32px;
  height: 32px;
  border-radius: var(--u-r-inner);
  font-size: 14px;
}

.u-attn__icon.is-error {
  background: var(--u-danger-soft);
  color: var(--u-danger-text);
}

.u-attn__icon.is-wait {
  background: var(--u-warn-soft);
  color: var(--u-warn-text);
}

.u-attn__icon.is-info {
  background: var(--u-info-soft);
  color: var(--u-info-text);
}

.u-attn__main {
  flex: 1;
  min-width: 0;
}

.u-attn__title {
  font-weight: 550;
}

.u-attn__meta {
  margin-top: 2px;
  color: var(--u-ink-2);
  font-size: var(--u-t-sm);
}

.u-attn__action {
  flex: 0 1 auto;
  min-width: 0;
  max-width: 50%;
  align-self: center;
}

@media (max-width: 640px) {
  .u-attn {
    padding-inline: 14px;
  }
}
</style>
