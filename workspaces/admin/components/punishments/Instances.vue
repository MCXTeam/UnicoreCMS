<template>
  <div class="instances">
    <p class="instances__hint u-muted">{{ t('punishments.instances_hint') }}</p>

    <TransitionGroup v-if="state.options.value.instances.length" name="u-list" tag="div" class="instances__grid">
      <UPanel
        v-for="instance in state.options.value.instances"
        :key="instance.id"
        :title="instance.displayName || state.serverName(instance.serverId)"
      >
        <template v-if="instance.canEdit" #actions>
          <Button text size="small" severity="secondary" icon="pi pi-pencil" :label="t('admin.edit')" @click="edit(instance)" />
        </template>
        <div class="instances__card">
          <div class="instances__ident">
            <span class="instances__id u-mono u-muted">{{ instance.instanceId }}</span>
            <UPill v-if="instance.retired" tone="off" :label="t('punishments.retired')" />
          </div>
          <div v-for="provider in providersOf(instance.id)" :key="provider.id" class="instances__provider">
            <div class="instances__provider-head">
              <span class="u-mono instances__provider-name">{{ provider.providerId }}</span>
              <span class="u-muted">{{ provider.version }}</span>
              <UPill tone="info" :label="t(`punishments.mode_${provider.mode}`)" />
            </div>
            <UKeyValue
              :items="[
                { label: t('punishments.can_issue'), value: kindsText(provider.capabilities.issueKinds) },
                { label: t('punishments.can_revoke'), value: kindsText(provider.capabilities.revokeKinds) },
              ]"
            />
          </div>
        </div>
      </UPanel>
    </TransitionGroup>
    <UPanel v-else>
      <UEmpty icon="pi pi-server" :title="t('common.no_results')" />
    </UPanel>

    <Dialog class="u-dialog-sm" v-model:visible="visible" modal :closable="!busy" :header="t('punishments.instance_settings')">
      <div class="instances__form">
        <UField :label="t('admin.name')" v-slot="{ id }">
          <InputText :id="id" v-model="form.displayName" maxlength="128" />
        </UField>
        <UField :label="t('punishments.server_address')" v-slot="{ id }">
          <Select
            v-model="form.serverInstanceId"
            :inputId="id"
            :options="addresses"
            optionLabel="label"
            optionValue="id"
            showClear
            appendTo="body"
          />
        </UField>
        <Transition name="u-rise">
          <UCallout v-if="failure" tone="danger">{{ failure }}</UCallout>
        </Transition>
      </div>

      <template #footer>
        <Button :disabled="busy" :label="t('common.cancel')" severity="secondary" text @click="visible = false" />
        <Button :loading="busy" :label="t('common.save')" icon="pi pi-check" @click="save" />
      </template>
    </Dialog>
  </div>
</template>

<script setup lang="ts">
import type { PunishmentAdmin } from '~/composables/usePunishmentAdmin'
import type { PunishmentInstance } from '~/types/punishments'

const { state } = defineProps<{ state: PunishmentAdmin }>()

const { t } = useI18n()

const visible = ref(false)
const selected = ref<PunishmentInstance | null>(null)
const form = ref<{ displayName: string; serverInstanceId: string | null }>({ displayName: '', serverInstanceId: null })
const busy = ref(false)
const failure = ref('')

const providersOf = (instanceId: string) => state.options.value.providers.filter((provider) => provider.streamId === instanceId)
const kindsText = (kinds: string[]) => kinds.map(state.kindLabel).join(', ') || t('admin.no')

const addresses = computed(() =>
  state.options.value.serverInstances
    .filter((row) => row.serverId === selected.value?.serverId)
    .map((row) => ({ ...row, label: `${row.name || ''} ${row.host}:${row.port}`.trim() })),
)

function edit(instance: PunishmentInstance) {
  selected.value = instance
  form.value = { displayName: instance.displayName || '', serverInstanceId: instance.serverInstanceId || null }
  failure.value = ''
  visible.value = true
}

async function save() {
  if (busy.value || !selected.value) return

  busy.value = true
  failure.value = ''

  try {
    await state.action('patch', `/instances/${selected.value.id}`, form.value)
    visible.value = false
  } catch {
    failure.value = state.error.value
  } finally {
    busy.value = false
  }
}
</script>

<style scoped>
.instances {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.instances__hint {
  max-width: 80ch;
}

.instances__grid {
  position: relative;
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(min(100%, 360px), 1fr));
  gap: 16px;
}

.instances__card,
.instances__form {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.instances__ident {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 8px;
}

.instances__id {
  font-size: var(--u-t-xs);
  overflow-wrap: anywhere;
}

.instances__provider {
  display: flex;
  flex-direction: column;
  gap: 8px;
  padding: 12px;
  border: 1px solid var(--u-line);
  border-radius: var(--u-r-control);
  background: var(--u-panel-sunken);
}

.instances__provider-head {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 8px;
  font-size: var(--u-t-sm);
}

.instances__provider-name {
  font-weight: 600;
}

.instances__form :deep(.p-select) {
  width: 100%;
}
</style>
