<template>
  <div class="licenses">
    <UPageHeader :title="t('licensing.title')" :subtitle="t('licensing.hint')" :count="loaded ? entries.length : undefined">
      <template #actions>
        <UCan :perm="PERM_EXTENSIONS_MANAGE">
          <Button :label="t('licensing.activate')" icon="pi pi-key" :disabled="loading || !configured" @click="openActivation()" />
          <Button
            :label="t('licensing.check_now')"
            icon="pi pi-sync"
            severity="secondary"
            outlined
            :disabled="loading || !configured"
            @click="checkNow()"
          />
        </UCan>
        <Button :label="t('admin.refresh')" icon="pi pi-refresh" severity="secondary" text :loading="loading" @click="load()" />
      </template>
    </UPageHeader>

    <Transition name="u-rise">
      <UCallout v-if="loaded && !configured" tone="warn">{{ t('licensing.not_configured') }}</UCallout>
    </Transition>
    <Transition name="u-rise">
      <UCallout v-if="error && !dialogOpen" tone="danger">{{ error }}</UCallout>
    </Transition>
    <Transition name="u-rise">
      <UCallout v-if="saved" tone="info">{{ t('licensing.restart_hint') }}</UCallout>
    </Transition>

    <UPanel flush>
      <DataTable :value="entries" dataKey="key" :loading="loading">
        <template #empty>
          <div v-if="loading && !loaded" class="licenses__skeleton">
            <USkeleton v-for="n in 3" :key="n" height="44px" />
          </div>
          <UEmpty v-else icon="pi pi-key" :title="t('licensing.empty')" />
        </template>
        <Column :header="t('admin.name')">
          <template #body="{ data }">
            <ExtensionsIdentity :name="data.id" :meta="data.productId ?? '—'" :text="detailsOf(data)" />
          </template>
        </Column>
        <Column :header="t('admin.status')">
          <template #body="{ data }">
            <div class="licenses__state">
              <UStatus :tone="data.allowed ? 'done' : 'wait'" :label="t(data.allowed ? 'licensing.active' : 'licensing.blocked')" />
              <span class="licenses__note u-muted">{{
                data.allowed ? t('licensing.valid_until', { date: dateTime(data.expiresAt) }) : t(licenseReasonKey(data.reason))
              }}</span>
            </div>
          </template>
        </Column>
        <Column headerStyle="width: 1%">
          <template #body="{ data }">
            <div class="licenses__actions"><URowActions :actions="actionsFor(data)" :moreLabel="t('admin.more_actions')" /></div>
          </template>
        </Column>
      </DataTable>
    </UPanel>

    <LicensesActivateDialog v-model:visible="activationOpen" :item="selected" :pending="pending" :error="error" @submit="activateLicense" />
    <LicensesTransferDialog
      v-model:visible="transferOpen"
      :item="selected"
      :pending="pending"
      :error="error"
      :result="transferResult"
      @submit="createTransfer"
    />
    <LicensesReplacementDialog v-model:visible="replacementOpen" :value="replacementKey" />
  </div>
</template>

<script setup lang="ts">
import type { RowAction } from '~/components/ui/RowActions.vue'
import { PERM_EXTENSIONS_MANAGE } from '~/constants/extensions'
import type { ActivationPayload, LicenseEntry, TransferResult } from '~/types/licenses'
import { licenseReasonKey } from '~/utils/licenses'

const { t } = useI18n()
const { dateTime } = useFormat()

useHead({ title: computed(() => t('licensing.title')) })

const { entries, configured, loading, loaded, pending, error, load, checkNow, activate, transfer, clearError } = useLicenses()

const selected = ref<LicenseEntry | null>(null)
const activationOpen = ref(false)
const transferOpen = ref(false)
const replacementOpen = ref(false)
const replacementKey = ref('')
const transferResult = ref<TransferResult | null>(null)
const saved = ref(false)

const dialogOpen = computed(() => activationOpen.value || transferOpen.value)

watch(transferOpen, (open) => {
  if (!open) transferResult.value = null
})

watch(replacementOpen, (open) => {
  if (!open) replacementKey.value = ''
})

const detailsOf = (entry: LicenseEntry) =>
  [t(`licensing.kind_${entry.kind}`), entry.releaseId && `${t('licensing.release')}: ${entry.releaseId}`].filter(Boolean).join(' · ')

function actionsFor(entry: LicenseEntry): RowAction[] {
  return [
    {
      key: 'activate',
      inline: true,
      label: t('licensing.activate'),
      icon: 'pi pi-key',
      perm: PERM_EXTENSIONS_MANAGE,
      allowed: configured.value && !entry.activated,
      command: () => openActivation(entry),
    },
    {
      key: 'transfer',
      inline: true,
      label: t('licensing.transfer_action'),
      icon: 'pi pi-arrow-right-arrow-left',
      perm: PERM_EXTENSIONS_MANAGE,
      allowed: configured.value && entry.activated,
      command: () => openTransfer(entry),
    },
  ]
}

function openActivation(entry: LicenseEntry | null = null) {
  clearError()
  selected.value = entry
  activationOpen.value = true
}

function openTransfer(entry: LicenseEntry) {
  clearError()
  selected.value = entry
  transferResult.value = null
  transferOpen.value = true
}

async function activateLicense(body: ActivationPayload) {
  const result = await activate(body)
  if (!result) return
  activationOpen.value = false
  saved.value = true
  if (result.replacementKey) {
    replacementKey.value = result.replacementKey
    replacementOpen.value = true
  }
}

async function createTransfer(targetOrigin: string) {
  if (!selected.value) return
  transferResult.value = await transfer(selected.value, targetOrigin)
}

onMounted(load)
</script>

<style scoped>
.licenses {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.licenses__skeleton {
  display: flex;
  flex-direction: column;
  gap: 12px;
  padding: 8px 6px;
}

.licenses__state {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 4px;
}

.licenses__note {
  font-size: var(--u-t-xs);
}

.licenses__actions {
  display: flex;
  justify-content: flex-end;
}
</style>
