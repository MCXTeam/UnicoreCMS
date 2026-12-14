<template>
  <Dialog class="u-dialog-lg" v-model:visible="visible" modal :closable="!busy" :header="t('punishments.details')">
    <div v-if="item" class="case">
      <UKeyValue :items="summary">
        <template #value-3="{ item: row }"
          ><span class="case__reason">{{ row.value }}</span></template
        >
        <template #value-4>
          <UStatus
            :tone="statusMetaOf(PUNISHMENT_STATUS, item.status).tone"
            :label="t(statusMetaOf(PUNISHMENT_STATUS, item.status).label)"
          />
        </template>
      </UKeyValue>

      <Transition name="u-rise">
        <UCallout v-if="failure" tone="danger">{{ failure }}</UCallout>
      </Transition>

      <div v-if="canRevoke || canSale" class="case__actions">
        <Button
          v-if="canRevoke"
          severity="danger"
          outlined
          icon="pi pi-undo"
          :label="t('punishments.revoke')"
          :disabled="busy"
          @click="askRevoke"
        />
        <Button
          v-if="canSale"
          severity="secondary"
          outlined
          :icon="item.saleBlocked ? 'pi pi-lock-open' : 'pi pi-lock'"
          :label="t(item.saleBlocked ? 'punishments.allow_purchase' : 'punishments.block_purchase')"
          :disabled="busy"
          @click="saleOpen = !saleOpen"
        />
      </div>

      <Transition name="u-rise">
        <div v-if="saleOpen" class="case__form">
          <UField v-if="!item.saleBlocked" :label="t('punishments.purchase_block_reason')" required v-slot="{ id }">
            <Textarea :id="id" v-model="saleReason" rows="3" :maxlength="PUNISHMENT_TEXT_MAX" autoResize />
          </UField>
          <div>
            <Button :loading="busy" :disabled="!item.saleBlocked && !saleReason.trim()" :label="t('common.save')" @click="saveSale" />
          </div>
        </div>
      </Transition>

      <section class="case__section">
        <h3 class="case__title">{{ t('punishments.delivery') }}</h3>
        <DataTable :value="details?.bindings || []" dataKey="id">
          <template #empty
            ><span class="u-muted">{{ t('common.empty') }}</span></template
          >
          <Column :header="t('punishments.instances')">
            <template #body="{ data }"
              >{{ state.instanceName(data.streamId) }} · <span class="u-mono">{{ data.providerId }}</span></template
            >
          </Column>
          <Column :header="t('punishments.status')">
            <template #body="{ data }">
              <UStatus
                :tone="statusMetaOf(DELIVERY_STATUS, data.status).tone"
                :label="t(statusMetaOf(DELIVERY_STATUS, data.status).label)"
              />
              <p v-if="data.detail" class="case__detail">{{ data.detail }}</p>
            </template>
          </Column>
          <Column headerStyle="width: 1%">
            <template #body="{ data }">
              <div class="case__row-actions">
                <Button
                  v-if="canDeliver && RETRYABLE_DELIVERY_STATUSES.includes(data.status)"
                  text
                  size="small"
                  icon="pi pi-refresh"
                  :label="t('admin.retry')"
                  :disabled="busy"
                  @click="retry(data.id)"
                />
                <Button
                  v-if="canDeliver && data.status === 'UNKNOWN' && !data.revokeCommandId"
                  text
                  size="small"
                  icon="pi pi-check-circle"
                  :label="t('punishments.verify')"
                  @click="startVerification(data)"
                />
              </div>
            </template>
          </Column>
        </DataTable>

        <Transition name="u-rise">
          <div v-if="verification" class="case__form">
            <p class="u-muted">{{ t('punishments.verify_hint') }}</p>
            <UField :label="t('punishments.external_id')" required v-slot="{ id }">
              <InputText :id="id" v-model="externalId" maxlength="256" />
            </UField>
            <UField :label="t('punishments.resolution_reason')" required v-slot="{ id }">
              <Textarea :id="id" v-model="verificationReason" rows="3" :maxlength="PUNISHMENT_TEXT_MAX" autoResize />
            </UField>
            <div>
              <Button
                :loading="busy"
                :disabled="!externalId.trim() || !verificationReason.trim()"
                :label="t('punishments.verify')"
                @click="verify"
              />
            </div>
          </div>
        </Transition>
      </section>

      <section v-if="canTransfer" class="case__section">
        <h3 class="case__title">{{ t('punishments.transfer') }}</h3>
        <p class="u-muted">{{ t(item.category === 'ACCOUNT' ? 'punishments.convert_hint' : 'punishments.transfer_hint') }}</p>
        <div class="case__transfer">
          <Select
            v-model="destination"
            :options="destinations"
            optionLabel="label"
            :placeholder="t('punishments.scope')"
            :aria-label="t('punishments.scope')"
          />
          <Select
            v-if="destination?.type === 'INSTANCE'"
            v-model="conversionProvider"
            :options="conversionProviders"
            optionLabel="providerId"
            optionValue="providerId"
            :placeholder="t('punishments.provider')"
            :aria-label="t('punishments.provider')"
            @change="preview = null"
          />
          <Button :disabled="!destination || busy" outlined :label="t('punishments.preview')" @click="transfer(false)" />
        </div>
        <Transition name="u-rise">
          <div v-if="preview && destination" class="case__preview">
            <p>{{ t('punishments.preview_target', { scope: destination.label }) }}</p>
            <TransitionGroup name="u-list" tag="ul" class="case__members">
              <li v-for="member in previewAdded" :key="`add-${member.streamId}-${member.providerId}`" class="case__member is-add">
                <span aria-hidden="true">+</span>{{ state.instanceName(member.streamId) }} ·
                <span class="u-mono">{{ member.providerId }}</span>
              </li>
              <li
                v-for="member in preview.remove || []"
                :key="`remove-${member.streamId}-${member.providerId}`"
                class="case__member is-remove"
              >
                <span aria-hidden="true">−</span>{{ state.instanceName(member.streamId) }} ·
                <span class="u-mono">{{ member.providerId }}</span>
              </li>
            </TransitionGroup>
            <div>
              <Button :label="t('punishments.confirm_transfer')" :loading="busy" @click="transfer(true)" />
            </div>
          </div>
        </Transition>
      </section>

      <section class="case__section">
        <h3 class="case__title">{{ t('punishments.audit') }}</h3>
        <DataTable :value="details?.audit || []">
          <template #empty
            ><span class="u-muted">{{ t('common.empty') }}</span></template
          >
          <Column :header="t('common.date')">
            <template #body="{ data }"
              ><span class="u-num">{{ dateTime(data.createdAt, DATE_TIME_SECONDS_FORMAT) }}</span></template
            >
          </Column>
          <Column :header="t('punishments.action')">
            <template #body="{ data }">
              {{ t(`punishments.audit_${data.action.replaceAll('.', '_')}`) }}
              <p v-if="data.detail?.reason" class="case__detail">{{ data.detail.reason }}</p>
            </template>
          </Column>
          <Column field="actorUuid" :header="t('players.moderator')">
            <template #body="{ data }"
              ><span class="u-mono u-muted">{{ data.actorUuid }}</span></template
            >
          </Column>
        </DataTable>
      </section>
    </div>
  </Dialog>
</template>

<script setup lang="ts">
import { DATE_TIME_SECONDS_FORMAT } from '~/constants/formats'
import { PUNISHMENT_TEXT_MAX, RETRYABLE_DELIVERY_STATUSES } from '~/constants/punishments'
import { DELIVERY_STATUS, PUNISHMENT_STATUS } from '~/constants/status/punishments'
import type { PunishmentAdmin } from '~/composables/usePunishmentAdmin'
import type { PunishmentBinding, PunishmentDetails, PunishmentScope, PunishmentTransferPreview } from '~/types/punishments'
import { kindLabelKey, statusMetaOf } from '~/utils/punishments'

const { state } = defineProps<{ state: PunishmentAdmin }>()
const visible = defineModel<boolean>('visible', { default: false })

const { t } = useI18n()
const { dateTime } = useFormat()
const confirm = useConfirmAction()

type Destination = PunishmentScope & { label: string }

const item = computed(() => state.selected.value)
const details = ref<PunishmentDetails | null>(null)
const failure = ref('')
const busy = ref(false)
const saleOpen = ref(false)
const saleReason = ref('')
const verification = ref<PunishmentBinding | null>(null)
const externalId = ref('')
const verificationReason = ref('')
const destination = ref<Destination | null>(null)
const preview = ref<PunishmentTransferPreview | null>(null)
const conversionProvider = ref('')
const conversionId = ref(crypto.randomUUID())

const active = computed(() => item.value?.status === 'ACTIVE')
const desiredActive = computed(() => item.value?.desired === 'ACTIVE')
const isAccount = computed(() => item.value?.category === 'ACCOUNT')
const canRevoke = computed(() => Boolean(item.value?.allowedActions?.revoke && active.value && desiredActive.value))
const canSale = computed(() => Boolean(item.value?.allowedActions?.sale && active.value))
const canDeliver = computed(() => (desiredActive.value ? item.value?.allowedActions?.transfer : item.value?.allowedActions?.revoke))
const canTransfer = computed(
  () =>
    active.value &&
    desiredActive.value &&
    (item.value?.allowedActions?.transfer || (isAccount.value && item.value?.allowedActions?.revoke)),
)
const previewAdded = computed(() => preview.value?.add || preview.value?.servers || [])

const summary = computed(() => {
  const row = item.value

  return [
    { label: t('players.player'), value: row?.user?.username || row?.subjectUuid || null },
    { label: t('punishments.category'), value: row ? t(isAccount.value ? 'punishments.account' : kindLabelKey(row.kind)) : null },
    { label: t('punishments.scope'), value: row ? state.scopeLabel(row.scope) : null },
    { label: t('players.reason'), value: row?.reason ?? null },
    { label: t('punishments.status'), value: null },
    { label: t('players.unban_date'), value: row?.expires ? dateTime(row.expires) : t('players.never') },
  ]
})

const destinations = computed<Destination[]>(() =>
  state.options.value.scopes
    .filter((scope) => scope.issue && scope.issueKinds?.includes(item.value?.kind ?? '') && (isAccount.value || scope.type === 'GROUP'))
    .map((scope) => ({ ...scope, label: state.scopeLabel(scope) })),
)

const conversionProviders = computed(() =>
  state.options.value.providers.filter(
    (provider) => provider.streamId === destination.value?.id && provider.capabilities.issueKinds.includes('BAN'),
  ),
)

watch(visible, (open) => {
  if (!open) return

  details.value = null
  failure.value = ''
  saleOpen.value = false
  saleReason.value = ''
  verification.value = null
  destination.value = null
  preview.value = null
  conversionProvider.value = ''
  conversionId.value = crypto.randomUUID()
  void loadDetails()
})

watch(destination, () => {
  conversionProvider.value = ''
  preview.value = null
})

async function loadDetails() {
  if (!item.value) return

  try {
    details.value = await state.api<PunishmentDetails>('get', `/cases/${item.value.id}`)
  } catch {
    failure.value = t('punishments.load_error')
  }
}

async function run(method: 'post' | 'patch', path: string, body: unknown) {
  if (busy.value || !item.value) return

  busy.value = true
  failure.value = ''

  try {
    await state.action(method, `/cases/${item.value.id}${path}`, body)
    visible.value = false
  } catch {
    failure.value = state.error.value
  } finally {
    busy.value = false
  }
}

function askRevoke() {
  if (!item.value) return

  const { revision } = item.value

  confirm.ask({
    header: t('punishments.revoke'),
    message: t('punishments.revoke_confirm', { scope: state.scopeLabel(item.value.scope) }),
    acceptLabel: t('punishments.revoke'),
    danger: true,
    accept: () => run('post', '/revoke', { revision }),
  })
}

const saveSale = () =>
  run('patch', '/sale', { revision: item.value?.revision, blocked: !item.value?.saleBlocked, reason: saleReason.value })

const retry = (bindingId: string) => run('post', '/retry', { bindingId })

function startVerification(binding: PunishmentBinding) {
  verification.value = binding
  externalId.value = ''
  verificationReason.value = ''
}

const verify = () =>
  run('post', '/verify', { bindingId: verification.value?.id, externalId: externalId.value, reason: verificationReason.value })

async function transfer(confirmed: boolean) {
  const row = item.value
  const target = destination.value

  if (busy.value || !row || !target) return

  busy.value = true
  failure.value = ''

  try {
    const body = isAccount.value
      ? {
          requestId: conversionId.value,
          subjectUuid: row.subjectUuid,
          kind: 'BAN',
          reason: row.reason,
          scopeType: target.type,
          scopeId: target.id || undefined,
          providerId: target.type === 'INSTANCE' ? conversionProvider.value || undefined : undefined,
          revision: row.revision,
          confirm: confirmed,
          previewToken: confirmed ? preview.value?.previewToken : undefined,
        }
      : { revision: row.revision, groupId: target.id, groupRevision: preview.value?.groupRevision, confirm: confirmed }
    const response = await state.action('post', `/cases/${row.id}/${isAccount.value ? 'convert-account' : 'transfer'}`, body)

    if (confirmed) visible.value = false
    else preview.value = response.preview
  } catch {
    preview.value = null
    failure.value = state.error.value
  } finally {
    busy.value = false
  }
}
</script>

<style scoped>
.case {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.case__reason {
  white-space: pre-wrap;
}

.case__actions,
.case__transfer,
.case__row-actions {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 8px;
}

.case__transfer > * {
  flex: 1 1 200px;
  min-width: 0;
}

.case__transfer > .p-button {
  flex: 0 0 auto;
}

.case__form,
.case__preview {
  display: flex;
  flex-direction: column;
  gap: 12px;
  padding: 16px;
  border: 1px solid var(--u-line);
  border-radius: var(--u-r-control);
  background: var(--u-panel-sunken);
}

.case__section {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.case__title {
  font-size: var(--u-t-md);
  font-weight: 600;
}

.case__detail {
  margin-top: 2px;
  color: var(--u-ink-2);
  font-size: var(--u-t-xs);
  overflow-wrap: anywhere;
  white-space: pre-wrap;
}

.case__members {
  position: relative;
  display: flex;
  flex-direction: column;
  gap: 4px;
  margin: 0;
  padding: 0;
  list-style: none;
}

.case__member {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: var(--u-t-sm);
}

.case__member.is-add > span:first-child {
  color: var(--u-ok-text);
}

.case__member.is-remove > span:first-child {
  color: var(--u-danger-text);
}
</style>
