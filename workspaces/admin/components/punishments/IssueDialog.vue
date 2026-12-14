<template>
  <Dialog class="u-dialog-md" v-model:visible="visible" modal :closable="!busy" :header="t('punishments.issue')">
    <div class="issue">
      <UField :label="t('players.player')" required v-slot="{ id }">
        <AutoComplete
          v-model="player"
          :inputId="id"
          :suggestions="candidates"
          optionLabel="username"
          forceSelection
          appendTo="body"
          @complete="lookup"
        />
      </UField>
      <UField :label="t('punishments.scope')" required v-slot="{ id }">
        <Select v-model="scope" :inputId="id" :options="scopes" optionLabel="label" appendTo="body" />
      </UField>
      <UField :label="t('punishments.kind')" required v-slot="{ id }">
        <Select v-model="form.kind" :inputId="id" :options="kinds" optionLabel="label" optionValue="value" appendTo="body" />
      </UField>
      <Transition name="u-rise">
        <UField v-if="scope?.type === 'INSTANCE'" :label="t('punishments.provider')" v-slot="{ id }">
          <Select
            v-model="form.providerId"
            :inputId="id"
            :options="providers"
            optionLabel="providerId"
            optionValue="providerId"
            appendTo="body"
          />
        </UField>
      </Transition>
      <UField :label="t('players.reason')" required v-slot="{ id }">
        <Textarea :id="id" v-model="form.reason" rows="3" :maxlength="PUNISHMENT_TEXT_MAX" autoResize />
      </UField>
      <UField :label="t('punishments.until_hint')" :required="timed && !permanent" :disabled="!timed" v-slot="{ id, disabled }">
        <DatePicker
          v-model="until"
          :inputId="id"
          showTime
          hourFormat="24"
          showIcon
          showButtonBar
          :disabled="disabled"
          :minDate="now"
          appendTo="body"
        />
      </UField>
      <Transition name="u-rise">
        <UCallout v-if="scope && !timed" tone="info">{{ t('punishments.permanent_only') }}</UCallout>
      </Transition>
      <Transition name="u-rise">
        <UCallout v-if="failure" tone="danger">{{ failure }}</UCallout>
      </Transition>
    </div>

    <template #footer>
      <Button :disabled="busy" :label="t('common.cancel')" severity="secondary" text @click="visible = false" />
      <Button :loading="busy" :disabled="!ready" :label="t('punishments.issue')" @click="save" />
    </template>
  </Dialog>
</template>

<script setup lang="ts">
import { PUNISHMENT_TEXT_MAX } from '~/constants/punishments'
import type { PunishmentAdmin } from '~/composables/usePunishmentAdmin'
import type { PunishmentPlayer, PunishmentScope } from '~/types/punishments'
import { kindLabelKey } from '~/utils/punishments'

const DEFAULT_KIND = 'BAN'

const { state } = defineProps<{ state: PunishmentAdmin }>()
const visible = defineModel<boolean>('visible', { default: false })

const { t } = useI18n()

const player = ref<PunishmentPlayer | null>(null)
const candidates = ref<PunishmentPlayer[]>([])
const scope = ref<(PunishmentScope & { label: string }) | null>(null)
const until = ref<Date | null>(null)
const busy = ref(false)
const failure = ref('')
const now = ref(new Date())
const form = reactive({ requestId: crypto.randomUUID(), kind: DEFAULT_KIND, reason: '', providerId: '' })

const scopes = computed(() =>
  state.options.value.scopes.filter((area) => area.issue).map((area) => ({ ...area, label: state.scopeLabel(area) })),
)
const kinds = computed(() => (scope.value?.issueKinds || []).map((value) => ({ value, label: t(kindLabelKey(value)) })))

const providers = computed(() =>
  state.options.value.providers.filter(
    (provider) =>
      provider.streamId === scope.value?.id &&
      provider.mode === 'bidirectional' &&
      provider.capabilities.issueKinds.includes(form.kind) &&
      provider.capabilities.revokeKinds.includes(form.kind),
  ),
)

const selectedProvider = computed(
  () =>
    providers.value.find((provider) => provider.providerId === form.providerId) ||
    (providers.value.length === 1 ? providers.value[0] : null),
)

const timed = computed(() =>
  selectedProvider.value
    ? (selectedProvider.value.capabilities.timedKinds || selectedProvider.value.capabilities.issueKinds).includes(form.kind)
    : Boolean(scope.value?.timedKinds?.includes(form.kind)),
)

const permanent = computed(() =>
  selectedProvider.value
    ? (selectedProvider.value.capabilities.permanentKinds || selectedProvider.value.capabilities.issueKinds).includes(form.kind)
    : Boolean(scope.value?.permanentKinds?.includes(form.kind)),
)

const ready = computed(
  () =>
    Boolean(player.value?.uuid && scope.value && form.reason.trim()) &&
    !(scope.value?.type === 'INSTANCE' && providers.value.length > 1 && !form.providerId) &&
    !(timed.value && !permanent.value && !until.value),
)

watch(visible, (open) => {
  if (!open) return

  player.value = null
  candidates.value = []
  scope.value = null
  until.value = null
  failure.value = ''
  now.value = new Date()
  Object.assign(form, { requestId: crypto.randomUUID(), kind: DEFAULT_KIND, reason: '', providerId: '' })
})

watch(kinds, () => {
  if (!kinds.value.some((kind) => kind.value === form.kind)) form.kind = kinds.value[0]?.value || DEFAULT_KIND
})

watch(timed, (enabled) => {
  if (!enabled) until.value = null
})

watch(scope, () => {
  form.providerId = ''
})

async function lookup(event: { query: string }) {
  candidates.value = await state.api<PunishmentPlayer[]>('get', `/players?search=${encodeURIComponent(event.query)}`).catch(() => [])
}

async function save() {
  if (busy.value || !ready.value || !player.value || !scope.value) return

  busy.value = true
  failure.value = ''

  try {
    await state.action('post', '/issue', {
      ...form,
      providerId: form.providerId || undefined,
      subjectUuid: player.value.uuid,
      scopeType: scope.value.type,
      scopeId: scope.value.id || undefined,
      expiresAtMs: until.value ? until.value.getTime() : undefined,
    })
    visible.value = false
  } catch {
    failure.value = state.error.value
  } finally {
    busy.value = false
  }
}
</script>

<style scoped>
.issue {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.issue :deep(.p-autocomplete),
.issue :deep(.p-autocomplete-input),
.issue :deep(.p-datepicker),
.issue :deep(.p-select) {
  width: 100%;
}
</style>
