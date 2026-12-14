<template>
  <section class="hardware" :aria-busy="state.loading.value">
    <div class="hardware__intro">
      <p class="hardware__description u-muted">{{ t('hardware.description') }}</p>
      <div class="hardware__intro-actions">
        <Button
          v-if="bannable.length > 1"
          :label="t('hardware.ban_all')"
          icon="pi pi-ban"
          severity="danger"
          outlined
          @click="openBan(bannable)"
        />
        <Button
          :label="t('hardware.refresh')"
          icon="pi pi-refresh"
          severity="secondary"
          outlined
          :loading="state.loading.value"
          @click="state.load"
        />
      </div>
    </div>

    <Transition name="u-fade">
      <UCallout v-if="state.error.value && !dialog" tone="danger">{{ state.error.value }}</UCallout>
    </Transition>

    <div v-if="state.loading.value && !state.devices.value.length" class="hardware__grid" role="status">
      <UPanel v-for="index in 2" :key="index">
        <div class="hardware__skeleton">
          <USkeleton v-for="line in 5" :key="line" :width="line % 2 ? '70%' : '100%'" />
        </div>
      </UPanel>
    </div>
    <UPanel v-else-if="!state.devices.value.length && !state.error.value">
      <UEmpty icon="pi pi-desktop" :title="t('hardware.empty')" />
    </UPanel>

    <TransitionGroup v-else name="u-list" tag="div" class="hardware__grid">
      <UPanel v-for="device in state.devices.value" :key="device.id" :title="`${t('hardware.device')} ${device.id.slice(0, 8)}`">
        <template #header-meta>
          <UPill :tone="device.activeBan ? 'error' : 'done'" :label="t(device.activeBan ? 'hardware.blocked' : 'hardware.allowed')" />
        </template>
        <div class="hardware__body">
          <UKeyValue :items="factsOf(device)">
            <template #[`value-${RELATED_INDEX}`]>
              <span v-for="(account, index) in device.users" :key="account.uuid">
                <span v-if="index">, </span>
                <NuxtLink :to="playerPath(account.uuid)">{{ account.username }}</NuxtLink>
              </span>
            </template>
          </UKeyValue>
          <UCallout v-if="device.activeBan" tone="warn">
            <strong>{{ device.activeBan.reason }}</strong>
            <br />
            {{ t('hardware.expires') }}: {{ expiryOf(device.activeBan.expiresAt) }}
          </UCallout>
          <UCollapse v-if="device.history.length" :title="`${t('hardware.history')} (${device.history.length})`">
            <ol class="hardware__history">
              <li v-for="ban in device.history" :key="ban.id" class="hardware__ban">
                <div class="hardware__ban-head">
                  <UPill :tone="ban.status === 'ACTIVE' ? 'error' : 'off'" :label="t(`hardware.status_${ban.status}`)" />
                  <span class="u-num u-muted">{{ dateTime(ban.issuedAt) }}</span>
                </div>
                <p>
                  {{ ban.reason }}
                  <span class="u-muted">
                    ·
                    <NuxtLink v-if="ban.actorUuid" :to="playerPath(ban.actorUuid)">{{ ban.actorName || t('hardware.moderator') }}</NuxtLink>
                    <template v-else>Gravit</template>
                  </span>
                </p>
                <p class="u-muted">{{ t('hardware.expires') }}: {{ expiryOf(ban.expiresAt) }}</p>
                <p v-if="ban.revokedAt" class="u-muted">
                  {{ dateTime(ban.revokedAt) }} · {{ ban.revokeReason }}
                  <template v-if="ban.revokedByUuid">
                    ·
                    <NuxtLink :to="playerPath(ban.revokedByUuid)">{{ ban.revokedByName || t('hardware.moderator') }}</NuxtLink>
                  </template>
                </p>
              </li>
            </ol>
          </UCollapse>
        </div>
        <template v-if="(device.canBan && !device.activeBan) || (device.canRevoke && device.activeBan)" #footer>
          <Button
            v-if="device.canBan && !device.activeBan"
            :label="t('hardware.ban_device')"
            icon="pi pi-ban"
            size="small"
            severity="danger"
            outlined
            @click="openBan([device])"
          />
          <Button
            v-if="device.canRevoke && device.activeBan"
            :label="t('hardware.revoke')"
            icon="pi pi-lock-open"
            size="small"
            severity="secondary"
            outlined
            @click="openRevoke(device)"
          />
        </template>
      </UPanel>
    </TransitionGroup>

    <Dialog
      class="u-dialog-sm"
      :visible="Boolean(dialog)"
      modal
      :header="actionLabel"
      :closable="!state.busy.value"
      :closeOnEscape="!state.busy.value"
      :dismissableMask="false"
      @update:visible="close"
    >
      <form id="hardware-ban-form" class="hardware__form" @submit.prevent="submit">
        <UCallout tone="warn">{{
          t(dialog === 'revoke' ? 'hardware.revoke_hint' : 'hardware.ban_hint', { count: selected.length })
        }}</UCallout>
        <p class="u-muted">{{ t('hardware.affected_users') }}: {{ affectedUsers }}</p>
        <UField :label="t('hardware.reason')" required v-slot="{ id }">
          <Textarea :id="id" v-model="reason" maxlength="2048" rows="3" autoResize :disabled="state.busy.value" autofocus />
        </UField>
        <UField v-if="dialog === 'ban'" :label="t('hardware.expires')" :hint="t('hardware.expiry_hint')" v-slot="{ id }">
          <DatePicker v-model="expires" :inputId="id" showTime hourFormat="24" showIcon iconDisplay="input" :disabled="state.busy.value" />
        </UField>
        <Transition name="u-rise">
          <UCallout v-if="state.error.value" tone="danger">{{ state.error.value }}</UCallout>
        </Transition>
      </form>
      <template #footer>
        <Button :label="t('common.cancel')" severity="secondary" text :disabled="state.busy.value" @click="close" />
        <Button
          type="submit"
          form="hardware-ban-form"
          :label="actionLabel"
          :severity="dialog === 'revoke' ? 'primary' : 'danger'"
          :loading="state.busy.value"
          :disabled="!reason.trim()"
        />
      </template>
    </Dialog>
  </section>
</template>

<script setup lang="ts">
import { playerPath } from '~/utils/players'
import type { HardwareDevice, HardwareDialog } from '~/types/hardware'

const RELATED_INDEX = 10

const props = defineProps<{ uuid: string }>()

const { t } = useI18n()
const { dateTime } = useFormat()
const state = useUserHardware(toRef(props, 'uuid'))

const dialog = ref<HardwareDialog | null>(null)
const selected = ref<HardwareDevice[]>([])
const reason = ref('')
const expires = ref<Date | null>(null)

const bannable = computed(() => state.devices.value.filter((device) => device.canBan && !device.activeBan))
const affectedUsers = computed(() => [...new Set(selected.value.flatMap((device) => device.users.map((user) => user.username)))].join(', '))
const actionLabel = computed(() => t(dialog.value === 'revoke' ? 'hardware.revoke' : 'hardware.ban_confirm'))

const unknown = (value?: string | number | null) => (value ? String(value) : t('hardware.unknown'))

const expiryOf = (expiresAt: string | null) => (expiresAt ? dateTime(expiresAt) : t('hardware.permanent'))

function factsOf(device: HardwareDevice) {
  const { info } = device

  return [
    { label: t('hardware.identifier'), value: device.id },
    { label: t('hardware.last_seen'), value: dateTime(device.lastSeenAt) },
    { label: t('hardware.first_seen'), value: dateTime(device.firstSeenAt) },
    { label: t('hardware.memory'), value: unknown(formatMemory(info.totalMemory)) },
    { label: t('hardware.processors'), value: `${info.physicalProcessors} / ${info.logicalProcessors}` },
    { label: t('hardware.frequency'), value: unknown(formatFrequency(info.processorMaxFreq)) },
    { label: t('hardware.graphics'), value: unknown(info.graphicCard) },
    { label: t('hardware.bitness'), value: unknown(info.bitness) },
    { label: t('hardware.disk'), value: unknown(info.hwDiskId) },
    { label: t('hardware.board'), value: unknown(info.baseboardSerialNumber) },
    { label: t('hardware.related_users'), value: null },
  ]
}

function open(next: HardwareDialog, devices: HardwareDevice[]) {
  selected.value = devices.map((device) => ({ ...device }))
  reason.value = ''
  expires.value = null
  state.error.value = ''
  dialog.value = next
}

const openBan = (devices: HardwareDevice[]) => open('ban', devices)

const openRevoke = (device: HardwareDevice) => open('revoke', [device])

function close() {
  if (!state.busy.value) dialog.value = null
}

async function submit() {
  if (!reason.value.trim()) return

  let expiresAt: string | null = null
  if (dialog.value === 'ban' && expires.value) {
    if (!Number.isFinite(expires.value.getTime()) || expires.value.getTime() <= Date.now()) {
      state.error.value = t('hardware.invalid_expiry')
      return
    }
    expiresAt = expires.value.toISOString()
  }

  const device = selected.value[0]
  const success =
    dialog.value === 'revoke'
      ? await state.action(`/${device.id}/revoke`, { banId: device.activeBan?.id, revision: device.revision, reason: reason.value })
      : await state.action('/ban', {
          userUuid: props.uuid,
          devices: selected.value.map(({ id, revision }) => ({ id, revision })),
          reason: reason.value,
          expiresAt,
        })
  if (success) dialog.value = null
}
</script>

<style scoped>
.hardware {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.hardware__intro {
  display: flex;
  align-items: flex-start;
  flex-wrap: wrap;
  gap: 12px 20px;
}

.hardware__description {
  flex: 1 1 360px;
  max-width: 65ch;
  font-size: var(--u-t-sm);
}

.hardware__intro-actions {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  margin-left: auto;
}

.hardware__grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(min(100%, 420px), 1fr));
  gap: 20px;
  align-items: start;
}

.hardware__skeleton,
.hardware__body {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.hardware__history {
  display: flex;
  flex-direction: column;
  gap: 12px;
  margin: 0;
  padding: 0;
  list-style: none;
  font-size: var(--u-t-sm);
  overflow-wrap: anywhere;
}

.hardware__ban {
  display: flex;
  flex-direction: column;
  gap: 4px;
  padding-top: 12px;
  border-top: 1px solid var(--u-line);
}

.hardware__ban:first-child {
  padding-top: 0;
  border-top: 0;
}

.hardware__ban-head {
  display: flex;
  align-items: center;
  gap: 8px;
}

.hardware__form {
  display: flex;
  flex-direction: column;
  gap: 16px;
}
</style>
