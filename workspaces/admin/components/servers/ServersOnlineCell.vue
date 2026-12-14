<template>
  <div v-if="entry" class="online-cell">
    <b class="online-cell__count u-num">{{ entry.online ? (entry.players ?? '—') : '—' }} / {{ entry.maxplayers || '—' }}</b>
    <UMeter
      :value="entry.online ? entry.players || 0 : 0"
      :max="entry.maxplayers || 1"
      :mark="entry.record || undefined"
      :tone="entry.online ? undefined : 'off'"
      :label="name"
    />
  </div>
  <span v-else class="u-muted">—</span>
</template>

<script setup lang="ts">
import type { ServerOnlineEntry } from '~/types/servers'

defineProps<{ entry?: ServerOnlineEntry; name: string }>()
</script>

<style scoped>
.online-cell {
  display: flex;
  flex-direction: column;
  gap: 8px;
  min-width: 160px;
  max-width: 240px;
}

.online-cell__count {
  font-size: var(--u-t-sm);
  font-weight: 600;
}
</style>
