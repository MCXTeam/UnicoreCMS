<template>
  <component :is="to ? NuxtLink : 'div'" v-bind="to ? { to } : {}" class="u-list-row" :class="{ 'is-link': to }">
    <div v-if="$slots.leading" class="u-list-row__leading">
      <slot name="leading" />
    </div>
    <div class="u-list-row__main">
      <div class="u-list-row__title">{{ title }}</div>
      <div v-if="meta" class="u-list-row__meta">{{ meta }}</div>
    </div>
    <div v-if="$slots.end" class="u-list-row__end">
      <slot name="end" />
    </div>
  </component>
</template>

<script setup lang="ts">
import { NuxtLink } from '#components'

defineProps<{ to?: string; title: string; meta?: string }>()

defineSlots<{ leading?: () => unknown; end?: () => unknown }>()
</script>

<style scoped>
.u-list-row {
  display: flex;
  align-items: center;
  gap: 12px;
  min-width: 0;
  padding: 12px 18px;
  border-bottom: 1px solid var(--u-line);
  color: inherit;
  transition: background var(--u-dur) var(--u-ease);
}

.u-list-row:last-child {
  border-bottom: 0;
}

.u-list-row.is-link:hover {
  background: var(--u-panel-hover);
  text-decoration: none;
}

.u-list-row__leading {
  flex: none;
  display: flex;
}

.u-list-row__main {
  flex: 1;
  min-width: 0;
}

.u-list-row__title,
.u-list-row__meta {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.u-list-row__title {
  font-weight: 550;
}

.u-list-row__meta {
  color: var(--u-ink-2);
  font-size: var(--u-t-xs);
}

.u-list-row__end {
  display: flex;
  flex-direction: column;
  align-items: flex-end;
  gap: 4px;
  text-align: right;
}

@media (max-width: 640px) {
  .u-list-row {
    padding-inline: 14px;
  }
}
</style>
