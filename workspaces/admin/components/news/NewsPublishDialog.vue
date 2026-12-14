<template>
  <Dialog class="u-dialog-md" v-model:visible="visible" modal :header="t('admin.publish_dialog')">
    <div class="news-publish">
      <UField :label="t('admin.publish_targets')">
        <NewsTargetList v-model="selectedTargets" :targets="targets" scope="publish" />
      </UField>
      <UField :label="t('admin.publish_history')">
        <DataTable :value="deliveries" :loading="historyLoading" dataKey="id">
          <template #empty>
            <UEmpty icon="pi pi-send" :title="t('admin.publish_history_empty')" />
          </template>
          <Column field="webhook.name" :header="t('admin.name')" />
          <Column :header="t('common.status')">
            <template #body="{ data }">
              <UStatus :tone="statusOf(data).tone" :label="t(statusOf(data).label)" />
            </template>
          </Column>
          <Column :header="t('common.date')">
            <template #body="{ data }"
              ><span class="u-num">{{ dateTime(data.sentAt || data.created) }}</span></template
            >
          </Column>
          <Column :header="t('admin.attempts')">
            <template #body="{ data }">
              <span v-tooltip.left="data.error || undefined" class="u-num">{{ data.attempts }}</span>
            </template>
          </Column>
          <Column headerStyle="width: 1%">
            <template #body="{ data }">
              <Button
                v-if="data.status === 'failed'"
                icon="pi pi-replay"
                text
                severity="secondary"
                size="small"
                :aria-label="t('admin.retry')"
                v-tooltip.top="t('admin.retry')"
                @click="retry(data)"
              />
            </template>
          </Column>
        </DataTable>
      </UField>
    </div>
    <template #footer>
      <Button :disabled="saving" :label="t('common.cancel')" severity="secondary" text @click="visible = false" />
      <Button
        :loading="saving"
        :disabled="!selectedTargets.length"
        :label="t('admin.publish_update')"
        icon="pi pi-refresh"
        severity="secondary"
        outlined
        @click="publish('update')"
      />
      <Button
        :loading="saving"
        :disabled="!selectedTargets.length"
        :label="t('admin.publish_new')"
        icon="pi pi-send"
        @click="publish('create')"
      />
    </template>
  </Dialog>
</template>

<script setup lang="ts">
import { DELIVERY_STATUS } from '~/constants/content'
import type { NewsDelivery, NewsRow, PublishTarget } from '~/types/content'
import { deliveryStatusOf } from '~/utils/content'

const props = defineProps<{ news: NewsRow | null; targets: PublishTarget[] }>()
const visible = defineModel<boolean>('visible', { default: false })

const { t } = useI18n()
const { $api } = useNuxtApp()
const notify = useNotify()
const { refresh: refreshAttention } = useAttention()
const { dateTime } = useFormat()
const { saving, run } = useSaveAction()

const selectedTargets = ref<number[]>([])
const deliveries = ref<NewsDelivery[]>([])
const historyLoading = ref(false)

const statusOf = (delivery: NewsDelivery) => DELIVERY_STATUS[deliveryStatusOf(delivery.status)]

async function loadDeliveries() {
  deliveries.value = (await $api.get(`/news/${props.news?.id}/deliveries`)).data
}

watch(visible, async (open) => {
  if (!open) return
  selectedTargets.value = props.targets.map((target) => target.id)
  deliveries.value = []
  historyLoading.value = true
  try {
    await loadDeliveries()
  } catch (error) {
    notify.error(error)
  } finally {
    historyLoading.value = false
  }
})

async function publish(mode: 'create' | 'update') {
  const done = await run(() => $api.post(`/news/${props.news?.id}/publish`, { mode, webhooks: selectedTargets.value }), {
    success: 'admin.publish_queued',
    failure: 'admin.invalid_data',
  })
  if (done) visible.value = false
}

async function retry(delivery: NewsDelivery) {
  try {
    await $api.post(`/news/deliveries/${delivery.id}/retry`)
    await Promise.all([loadDeliveries(), refreshAttention()])
  } catch (error) {
    notify.error(error)
  }
}
</script>

<style scoped>
.news-publish {
  display: flex;
  flex-direction: column;
  gap: 18px;
}
</style>
