<template>
  <Dialog class="u-dialog-md" v-model:visible="visible" modal :header="t('admin.logs_details')">
    <div v-if="log" class="log-details">
      <div class="log-details__head">
        <strong class="log-details__action">{{ actionLabel }}</strong>
        <UStatus :tone="LOG_STATUS_META[log.status].tone" :label="t(LOG_STATUS_META[log.status].label)" />
      </div>
      <UKeyValue v-if="context.length" :items="context" />
      <section v-if="changes.length" class="log-details__block">
        <h3 class="log-details__title">{{ t('admin.logs_changes') }}</h3>
        <DataTable :value="changes" size="small">
          <Column field="field" :header="t('admin.logs_field')">
            <template #body="{ data }">
              <span class="u-mono">{{ data.field }}</span>
            </template>
          </Column>
          <Column field="before" :header="t('admin.logs_before')" />
          <Column field="after" :header="t('admin.logs_after')" />
        </DataTable>
      </section>
      <section v-if="meta.length" class="log-details__block">
        <h3 class="log-details__title">{{ t('admin.logs_details') }}</h3>
        <UKeyValue :items="meta" />
      </section>
    </div>
  </Dialog>
</template>

<script setup lang="ts">
import { LOG_STATUS_META } from '~/constants/status/logs'
import type { AuditLog } from '~/types/system'
import type { KeyValueItem } from '~/types/ui'
import { changeRows, plainValue, translatedOr } from '~/utils/logs'

const props = defineProps<{ log: AuditLog | null; actionLabel: string }>()
const visible = defineModel<boolean>('visible', { default: false })

const { t } = useI18n()

const context = computed<KeyValueItem[]>(() => {
  const items: KeyValueItem[] = []
  if (props.log?.client) items.push({ label: t('admin.logs_client'), value: props.log.client })
  if (props.log?.ip) items.push({ label: 'IP', value: props.log.ip })
  return items
})

const changes = computed(() => (props.log?.changes ? changeRows(props.log.changes) : []))

function metaValue(key: string, value: unknown) {
  if (key === 'reason') return translatedOr(t, `audit.reason.${value}`, String(value))
  if (typeof value === 'boolean') return t(value ? 'admin.yes' : 'admin.no')
  return plainValue(value)
}

const meta = computed<KeyValueItem[]>(() =>
  Object.entries(props.log?.meta ?? {}).map(([key, value]) => ({
    label: translatedOr(t, `audit.meta.${key}`, key),
    value: metaValue(key, value),
  })),
)
</script>

<style scoped>
.log-details {
  display: flex;
  flex-direction: column;
  gap: 16px;
  overflow-wrap: anywhere;
}

.log-details__head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
}

.log-details__action {
  font-size: var(--u-t-lg);
  font-weight: 600;
}

.log-details__block {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.log-details__title {
  color: var(--u-ink-2);
  font-size: var(--u-t-sm);
  font-weight: 600;
}
</style>
