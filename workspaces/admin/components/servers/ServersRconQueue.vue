<template>
  <Dialog class="u-dialog-lg" v-model:visible="visible" modal :header="`${t('admin.rcon_queue')} · ${serverName ?? serverId ?? ''}`">
    <div class="queue">
      <div class="queue__bar">
        <p class="queue__hint">{{ t('admin.rcon_queue_hint') }}</p>
        <div class="queue__actions">
          <Button
            :label="t('admin.refresh')"
            icon="pi pi-refresh"
            severity="secondary"
            size="small"
            :loading="queue.loading.value"
            @click="queue.load()"
          />
          <Button
            :label="t('admin.rcon_retry_failed')"
            icon="pi pi-replay"
            severity="secondary"
            size="small"
            :loading="queue.retrying.value"
            @click="retryFailed"
          />
        </div>
      </div>

      <DataTable :value="queue.items.value" :loading="queue.loading.value" dataKey="id" paginator :rows="10" :alwaysShowPaginator="false">
        <template #empty>
          <UEmpty icon="pi pi-list" :title="t('admin.rcon_queue_empty')" />
        </template>
        <Column :header="t('admin.operation')">
          <template #body="{ data }">
            <div class="queue__operation">
              <span class="queue__label">{{ data.label || '—' }}</span>
              <span class="queue__command u-mono">{{ data.command }}</span>
            </div>
          </template>
        </Column>
        <Column :header="t('admin.status')">
          <template #body="{ data }">
            <div class="queue__state">
              <UStatus :tone="statusOf(data.status).tone" :label="t(statusOf(data.status).label)" />
              <span v-if="data.error" class="queue__error">{{ data.error }}</span>
            </div>
          </template>
        </Column>
        <Column field="attempts" :header="t('admin.attempts')">
          <template #body="{ data }"
            ><span class="u-num">{{ data.attempts }}</span></template
          >
        </Column>
        <Column field="created" :header="t('admin.created')">
          <template #body="{ data }"
            ><span class="u-num">{{ dateTime(data.created) }}</span></template
          >
        </Column>
      </DataTable>
    </div>

    <template #footer>
      <Button :label="t('admin.close')" severity="secondary" text @click="visible = false" />
    </template>
  </Dialog>
</template>

<script setup lang="ts">
import { RCON_COMMAND_STATUS } from '~/constants/status/servers'

const props = defineProps<{ serverId: string | null; serverName?: string }>()
const visible = defineModel<boolean>('visible', { default: false })

const { t } = useI18n()
const { dateTime } = useFormat()
const queue = useRconQueue(() => props.serverId)
const { refresh: refreshAttention } = useAttention()

async function retryFailed() {
  await queue.retryFailed()
  await refreshAttention()
}

const statusOf = (status: number) => RCON_COMMAND_STATUS[status] ?? RCON_COMMAND_STATUS[0]

watch(visible, (open) => {
  if (open) queue.load()
})
</script>

<style scoped>
.queue {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.queue__bar {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  justify-content: space-between;
  gap: 12px;
}

.queue__hint {
  flex: 1 1 280px;
  margin: 0;
  font-size: var(--u-t-sm);
  line-height: 1.5;
  color: var(--u-ink-2);
}

.queue__actions {
  display: flex;
  gap: 8px;
}

.queue__operation,
.queue__state {
  display: flex;
  flex-direction: column;
  gap: 2px;
  min-width: 0;
}

.queue__label {
  font-weight: 550;
}

.queue__command {
  max-width: 360px;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  font-size: var(--u-t-xs);
  color: var(--u-ink-2);
}

.queue__error {
  font-size: var(--u-t-xs);
  color: var(--u-danger-text);
}
</style>
