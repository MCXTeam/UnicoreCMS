<template>
  <UPanel :title="`${t('updates.plan')} ${op.manifest?.version ?? ''}`" :aria-busy="state.pending.value">
    <template #header-meta>
      <UPill :tone="updateStateTone(op.state)" :label="t(`updates.state.${op.state}`)" />
    </template>
    <div class="updates-operation">
      <UCallout v-if="state.pending.value" tone="info" icon="pi pi-spin pi-spinner">{{ t('updates.working') }}</UCallout>
      <UCallout v-if="op.failure" tone="danger">{{ state.message(`updates.error.${op.failure}`) }}</UCallout>
      <UCallout v-for="problem in op.errors" :key="problem" tone="danger"
        >{{ t('updates.incompatible') }}. {{ state.message(`updates.error.${problem}`) }}</UCallout
      >

      <section v-if="op.artifacts?.length" class="updates-operation__section">
        <h4 class="updates-operation__title">{{ t('updates.artifacts_title') }}</h4>
        <p class="updates-operation__text u-muted">{{ t('updates.artifacts_description') }}</p>
        <div v-for="artifact in op.artifacts" :key="artifact.part" class="updates-operation__check">
          <Checkbox
            v-model="acceptedArtifacts"
            :inputId="`${uid}-artifact-${artifact.part}`"
            :value="artifact.part"
            :disabled="blocked || !canPrepare || !editable"
          />
          <label :for="`${uid}-artifact-${artifact.part}`">{{ t(`updates.part.${artifact.part}`) }}</label>
        </div>
        <div v-if="canPrepare" class="updates-operation__row">
          <Button
            :label="t('updates.artifacts_confirm')"
            severity="warn"
            outlined
            :disabled="blocked || !editable || op.state === 'needs_resolution'"
            @click="state.action('artifacts', { id: op.id, components: acceptedArtifacts })"
          />
        </div>
      </section>

      <section v-if="op.extensions?.length" class="updates-operation__section">
        <h4 class="updates-operation__title">{{ t('updates.extensions') }}</h4>
        <p class="updates-operation__text u-muted">{{ t('updates.extension_choice') }}</p>
        <div v-for="extension in op.extensions" :key="extension.id" class="updates-operation__check">
          <Checkbox
            v-model="disabled"
            :inputId="`${uid}-disable-${extension.id}`"
            :value="extension.id"
            :disabled="!canPrepare || blocked"
          />
          <label :for="`${uid}-disable-${extension.id}`"
            >{{ extension.name }} <span class="u-muted u-mono">({{ extension.requires }})</span></label
          >
        </div>
        <div v-if="canPrepare" class="updates-operation__row">
          <Button
            :label="t('updates.disable_selected')"
            severity="warn"
            outlined
            :disabled="blocked || !editable"
            @click="state.action('disable', { id: op.id, extensions: disabled })"
          />
        </div>
      </section>

      <section class="updates-operation__section">
        <h4 class="updates-operation__title">{{ t('updates.changes') }}</h4>
        <p v-if="!op.changes?.length" class="updates-operation__text u-muted">{{ t('updates.no_changes') }}</p>
        <div v-else class="updates-operation__files">
          <DataTable :value="op.changes" dataKey="path" scrollable scrollHeight="384px" :showHeaders="false">
            <Column>
              <template #body="{ data }">
                <button type="button" class="updates-operation__path u-mono" @click="emit('diff', data.path)">{{ data.path }}</button>
              </template>
            </Column>
            <Column headerStyle="width: 1%">
              <template #body="{ data }">
                <UPill
                  :tone="data.resolved ? UPDATE_CHANGE_TONE.resolved : UPDATE_CHANGE_TONE.pending"
                  :label="t(`updates.change.${data.kind}`)"
                />
              </template>
            </Column>
          </DataTable>
        </div>
      </section>

      <UCallout v-if="op.state === 'ready'" tone="warn">{{ t('updates.install_notice') }}</UCallout>
      <UCallout v-if="op.state === 'recovery_required'" tone="danger">{{ t('updates.manual_recovery') }}</UCallout>
    </div>
    <template #footer>
      <Button
        v-if="canPrepare && editable"
        :label="t('updates.verify')"
        icon="pi pi-check-circle"
        severity="secondary"
        outlined
        :disabled="blocked || op.state === 'needs_resolution' || !!op.errors?.length"
        @click="state.action('verify', { id: op.id })"
      />
      <Button
        v-if="canApply && op.state === 'ready'"
        :label="t('updates.install')"
        icon="pi pi-download"
        :disabled="blocked"
        @click="askInstall"
      />
      <Button
        v-if="canPrepare && editable"
        :label="t('updates.cancel')"
        severity="secondary"
        text
        :disabled="blocked"
        @click="state.action('cancel', { id: op.id })"
      />
      <Button
        v-if="canRecover && op.recoverable"
        :label="t('updates.recover')"
        icon="pi pi-history"
        severity="danger"
        outlined
        :disabled="blocked"
        @click="state.action('recover', { id: op.id })"
      />
    </template>
  </UPanel>
</template>

<script setup lang="ts">
import { PERM_UPDATES_APPLY, PERM_UPDATES_PREPARE, PERM_UPDATES_RECOVER, OPERATION_KEY_SEPARATOR } from '~/constants/updates'
import { UPDATE_CHANGE_TONE } from '~/constants/status/updates'
import type { UpdatesState } from '~/composables/useUpdates'
import type { UpdateOperation } from '~/types/updates'
import { updateStateTone } from '~/utils/updates'

const props = defineProps<{ state: UpdatesState; op: UpdateOperation }>()
const emit = defineEmits<{ diff: [path: string] }>()

const { t } = useI18n()
const uid = useId()
const confirm = useConfirmAction()
const { canPrepare, canApply, canRecover } = useAccess({
  canPrepare: PERM_UPDATES_PREPARE,
  canApply: PERM_UPDATES_APPLY,
  canRecover: PERM_UPDATES_RECOVER,
})
const { blocked, editable } = props.state

const disabled = ref<string[]>([])
const acceptedArtifacts = ref<string[]>([])

const serverDisabled = computed(() => props.op.disabled || [])
const serverAccepted = computed(() => (props.op.artifacts || []).filter((artifact) => artifact.accepted).map((artifact) => artifact.part))

watch(
  () => [props.op.id, ...serverDisabled.value].join(OPERATION_KEY_SEPARATOR),
  () => {
    disabled.value = [...serverDisabled.value]
  },
  { immediate: true },
)

watch(
  () => [props.op.id, ...serverAccepted.value].join(OPERATION_KEY_SEPARATOR),
  () => {
    acceptedArtifacts.value = [...serverAccepted.value]
  },
  { immediate: true },
)

function askInstall() {
  confirm.ask({
    header: t('updates.install_title'),
    message: t('updates.install_notice'),
    acceptLabel: t('updates.install'),
    accept: () => props.state.action('apply', { id: props.op.id, hash: props.op.planHash }),
  })
}
</script>

<style scoped>
.updates-operation {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.updates-operation__section {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.updates-operation__title {
  font-size: var(--u-t-md);
}

.updates-operation__text {
  font-size: var(--u-t-sm);
  line-height: 1.5;
}

.updates-operation__check {
  display: flex;
  align-items: center;
  gap: 10px;
  font-size: var(--u-t-sm);
}

.updates-operation__row {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

.updates-operation__files {
  border: 1px solid var(--u-line);
  border-radius: var(--u-r-control);
  overflow: hidden;
}

.updates-operation__path {
  padding: 0;
  border: 0;
  background: none;
  color: var(--u-accent-text);
  font-size: var(--u-t-sm);
  text-align: left;
  overflow-wrap: anywhere;
  cursor: pointer;
}

.updates-operation__path:hover {
  text-decoration: underline;
}
</style>
