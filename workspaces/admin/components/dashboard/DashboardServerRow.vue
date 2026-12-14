<template>
  <NuxtLink to="/servers" class="server-row" :class="{ 'is-down': !entry.online }">
    <IconAvatar class="server-row__icon" :path="entry.server.icon" icon="pi pi-server" shape="square" />
    <span class="server-row__name">
      <b>{{ entry.server.name }}</b>
      <span class="u-mono">{{ [entry.server.id, entry.server.version].filter(Boolean).join(' · ') }}</span>
    </span>
    <span class="server-row__online">
      <span class="server-row__line">
        <UStatus v-if="!entry.online" :tone="SERVER_STATE.down.tone" :label="t(SERVER_STATE.down.label)" />
        <span v-else class="u-muted">{{ t('admin.chart_online') }}</span>
        <b class="u-num" data-no-stretch>{{ entry.online ? entry.players : '—' }} / {{ entry.maxplayers || '—' }}</b>
      </span>
      <UMeter
        :value="entry.online ? entry.players || 0 : 0"
        :max="entry.maxplayers || 1"
        :mark="entry.record || undefined"
        :tone="entry.online ? undefined : 'off'"
        :label="entry.server.name"
      />
    </span>
    <span class="server-row__record u-num">
      {{ t('admin.record_line', { record: entry.record, today: entry.record_today }) }}
    </span>
  </NuxtLink>
</template>

<script setup lang="ts">
import { SERVER_STATE } from '~/constants/status/servers'
import type { ServerOnlineEntry } from '~/types/servers'

defineProps<{ entry: ServerOnlineEntry }>()

const { t } = useI18n()
</script>

<style scoped>
.server-row {
  display: grid;
  grid-template-columns: 40px minmax(0, 1fr) minmax(160px, 240px) 140px;
  gap: 16px;
  align-items: center;
  padding: 12px 18px;
  border-bottom: 1px solid var(--u-line);
  color: inherit;
  text-decoration: none;
  transition: background var(--u-dur) var(--u-ease);
}

.server-row:last-child {
  border-bottom: 0;
}

.server-row:hover {
  background: var(--u-panel-hover);
  text-decoration: none;
}

.server-row__icon {
  width: 40px;
  height: 40px;
  border-radius: var(--u-r-inner);
}

.server-row.is-down .server-row__icon {
  filter: grayscale(1);
  opacity: 0.6;
}

.server-row__name {
  display: flex;
  flex-direction: column;
  gap: 2px;
  min-width: 0;
}

.server-row__name b {
  font-weight: 600;
}

.server-row__name .u-mono {
  font-size: var(--u-t-xs);
  color: var(--u-ink-2);
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.server-row__online {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.server-row__line {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 8px;
  font-size: var(--u-t-sm);
}

.server-row__line b {
  font-weight: 600;
}

.server-row__record {
  text-align: right;
  font-size: var(--u-t-xs);
  color: var(--u-ink-2);
}

@media (max-width: 640px) {
  .server-row {
    grid-template-columns: 40px minmax(0, 1fr);
    gap: 10px 12px;
    padding: 12px 14px;
  }

  .server-row__online {
    grid-column: 1 / -1;
  }

  .server-row__record {
    display: none;
  }
}
</style>
