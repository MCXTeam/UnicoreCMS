<template>
  <div class="purchases">
    <p class="purchases__hint u-muted">{{ t('punishments.purchase_admin_hint') }}</p>

    <Transition name="u-rise">
      <UCallout v-if="failure && !selected" tone="danger">{{ failure }}</UCallout>
    </Transition>

    <UPanel flush>
      <UToolbar>
        <SelectButton
          :modelValue="tab"
          :options="tabOptions"
          optionLabel="label"
          optionValue="value"
          :allowEmpty="false"
          :aria-label="t('punishments.purchases')"
          @update:modelValue="setTab"
        />
        <template #end>
          <Button :label="t('admin.refresh')" icon="pi pi-refresh" severity="secondary" outlined :loading="loading" @click="load" />
        </template>
      </UToolbar>
      <DataTable
        :value="rows"
        dataKey="id"
        lazy
        paginator
        :rows="PUNISHMENT_PAGE_SIZE"
        :totalRecords="total"
        :first="(page - 1) * PUNISHMENT_PAGE_SIZE"
        :loading="loading && !rows.length"
        @page="onPage"
      >
        <template #empty><UEmpty icon="pi pi-shopping-cart" :title="t('common.no_results')" /></template>
        <Column :header="t('common.date')">
          <template #body="{ data }"
            ><span class="u-num">{{ dateTime(data.createdAt) }}</span></template
          >
        </Column>
        <Column :header="t('players.player')">
          <template #body="{ data }"
            ><span class="purchases__player">{{ data.buyerName || data.buyerUuid }}</span></template
          >
        </Column>
        <Column :header="t('players.reason')">
          <template #body="{ data }"
            ><span class="purchases__reason">{{ data.snapshot.reason }}</span></template
          >
        </Column>
        <Column :header="t('admin.amount')">
          <template #body="{ data }"
            ><span class="u-num">{{ money(data.amount) }}</span></template
          >
        </Column>
        <Column :header="t('punishments.status')">
          <template #body="{ data }">
            <UStatus :tone="statusMetaOf(PURCHASE_STATUS, data.status).tone" :label="t(statusMetaOf(PURCHASE_STATUS, data.status).label)" />
            <p v-if="data.resolution" class="purchases__resolution">{{ data.resolution }}</p>
          </template>
        </Column>
        <Column headerStyle="width: 1%">
          <template #body="{ data }">
            <Button
              v-if="REFUNDABLE_PURCHASE_STATUSES.includes(data.status)"
              text
              size="small"
              icon="pi pi-replay"
              :label="t('punishments.refund')"
              @click="openRefund(data)"
            />
          </template>
        </Column>
      </DataTable>
    </UPanel>

    <Dialog class="u-dialog-sm" v-model:visible="refundOpen" modal :closable="!busy" :header="t('punishments.refund')">
      <div class="purchases__form">
        <p class="u-muted">{{ t('punishments.refund_hint') }}</p>
        <UField :label="t('punishments.resolution_reason')" required v-slot="{ id }">
          <Textarea :id="id" v-model="reason" rows="4" :maxlength="PUNISHMENT_TEXT_MAX" autoResize />
        </UField>
        <Transition name="u-rise">
          <UCallout v-if="failure" tone="danger">{{ failure }}</UCallout>
        </Transition>
      </div>

      <template #footer>
        <Button :disabled="busy" :label="t('common.cancel')" severity="secondary" text @click="refundOpen = false" />
        <Button :loading="busy" :disabled="!reason.trim()" :label="t('punishments.refund')" @click="refund" />
      </template>
    </Dialog>
  </div>
</template>

<script setup lang="ts">
import type { DataTablePageEvent } from 'primevue/datatable'
import {
  PUNISHMENT_PAGE_SIZE,
  PUNISHMENT_REFRESH_MS,
  PUNISHMENT_TABS,
  PUNISHMENT_TEXT_MAX,
  REFUNDABLE_PURCHASE_STATUSES,
} from '~/constants/punishments'
import { PURCHASE_STATUS } from '~/constants/status/punishments'
import type { PunishmentAdmin } from '~/composables/usePunishmentAdmin'
import type { PunishmentPurchasePage, PunishmentPurchaseRow } from '~/types/punishments'
import { statusMetaOf } from '~/utils/punishments'

const props = defineProps<{ state: PunishmentAdmin; active: boolean }>()
const state = props.state

const { t } = useI18n()
const { refresh: refreshAttention } = useAttention()
const { dateTime, money } = useFormat()

const rows = ref<PunishmentPurchaseRow[]>([])
const loading = ref(false)
const failure = ref('')
const selected = ref<PunishmentPurchaseRow | null>(null)
const refundOpen = ref(false)
const reason = ref('')
const busy = ref(false)
const tab = ref<string>(PUNISHMENT_TABS[0])
const page = ref(1)
const total = ref(0)

let timer: ReturnType<typeof setTimeout> | undefined
let mounted = false
let generation = 0

const tabOptions = computed(() => PUNISHMENT_TABS.map((value) => ({ value, label: t(`punishments.${value}`) })))

async function load() {
  if (!mounted || !props.active || document.visibilityState === 'hidden') return

  const current = ++generation

  clearTimeout(timer)
  loading.value = true

  try {
    const data = await state.api<PunishmentPurchasePage>('get', `/purchases?tab=${tab.value}&page=${page.value}`)

    if (mounted && current === generation) {
      rows.value = data.data
      total.value = data.meta.totalItems
      failure.value = ''
    }
  } catch {
    if (mounted && current === generation) failure.value = t('punishments.load_error')
  } finally {
    if (mounted && current === generation) {
      loading.value = false
      timer = setTimeout(load, PUNISHMENT_REFRESH_MS)
    }
  }
}

watch(
  () => props.active,
  (active) => {
    clearTimeout(timer)
    if (active) void load()
  },
)

watch(refundOpen, (open) => {
  if (!open && !busy.value) selected.value = null
})

function setTab(value: string) {
  tab.value = value
  page.value = 1
  void load()
}

function onPage(event: DataTablePageEvent) {
  page.value = event.page + 1
  void load()
}

function openRefund(row: PunishmentPurchaseRow) {
  selected.value = row
  reason.value = ''
  failure.value = ''
  refundOpen.value = true
}

async function refund() {
  if (busy.value || !selected.value) return

  busy.value = true
  failure.value = ''

  try {
    await state.action('post', `/purchases/${selected.value.id}/resolve`, { action: 'REFUND', reason: reason.value })
    refundOpen.value = false
    selected.value = null
    await Promise.all([load(), refreshAttention()])
  } catch {
    failure.value = state.error.value
  } finally {
    busy.value = false
  }
}

onMounted(() => {
  mounted = true
  void load()
})

onBeforeUnmount(() => {
  mounted = false
  generation++
  clearTimeout(timer)
})
</script>

<style scoped>
.purchases {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.purchases__hint {
  max-width: 80ch;
}

.purchases__form {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.purchases__player {
  font-weight: 600;
}

.purchases__reason {
  display: -webkit-box;
  max-width: 28rem;
  overflow: hidden;
  overflow-wrap: anywhere;
  -webkit-box-orient: vertical;
  -webkit-line-clamp: 2;
}

.purchases__resolution {
  margin-top: 2px;
  color: var(--u-ink-2);
  font-size: var(--u-t-xs);
  overflow-wrap: anywhere;
}
</style>
