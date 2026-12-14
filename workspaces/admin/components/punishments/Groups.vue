<template>
  <div class="groups">
    <div class="groups__intro">
      <p class="u-muted">{{ t('punishments.groups_hint') }}</p>
      <Button :label="t('punishments.create_group')" icon="pi pi-plus" @click="edit()" />
    </div>

    <TransitionGroup v-if="state.options.value.groups.length" name="u-list" tag="div" class="groups__grid">
      <UPanel v-for="group in state.options.value.groups" :key="group.id" :title="group.name">
        <div class="groups__card">
          <div class="groups__kinds">
            <UPill v-for="kind in group.kinds" :key="kind" tone="info" :label="state.kindLabel(kind)" />
          </div>
          <ul class="groups__facts">
            <li>{{ t('punishments.member_count', { count: group.members.length }) }}</li>
            <li class="u-muted">{{ t(group.enabled ? 'punishments.auto_on' : 'punishments.auto_off') }}</li>
          </ul>
          <div>
            <Button severity="secondary" outlined icon="pi pi-pencil" :label="t('admin.edit')" @click="edit(group)" />
          </div>
        </div>
      </UPanel>
    </TransitionGroup>
    <UPanel v-else>
      <UEmpty icon="pi pi-sitemap" :title="t('common.no_results')" />
    </UPanel>

    <Dialog class="u-dialog-md" v-model:visible="visible" modal :closable="!busy" :header="t('punishments.group_settings')">
      <div class="groups__form">
        <UField :label="t('punishments.group_id')" required v-slot="{ id }">
          <InputText :id="id" v-model="form.id" :disabled="Boolean(form.revision)" maxlength="64" :invalid="Boolean(form.id) && !idValid" />
        </UField>
        <UField :label="t('admin.name')" required v-slot="{ id }">
          <InputText :id="id" v-model="form.name" maxlength="128" />
        </UField>
        <UField :label="t('punishments.shared_kinds')" v-slot="{ id }">
          <MultiSelect
            v-model="form.kinds"
            :inputId="id"
            :options="kinds"
            optionLabel="label"
            optionValue="value"
            display="chip"
            appendTo="body"
          />
        </UField>
        <UField v-slot="{ id }">
          <div class="groups__check">
            <ToggleSwitch v-model="form.enabled" :inputId="id" />
            <label :for="id">{{ t('punishments.auto_share') }}</label>
          </div>
        </UField>
        <UField :label="t('punishments.members')" :hint="t('punishments.primary_hint')" v-slot="{ id }">
          <MultiSelect
            v-model="memberKeys"
            :inputId="id"
            :options="members"
            optionLabel="label"
            optionValue="key"
            filter
            :maxSelectedLabels="1"
            :selectedItemsLabel="t('punishments.selected_members', { count: memberKeys.length })"
            appendTo="body"
          />
        </UField>
        <TransitionGroup name="u-list" tag="div" class="groups__members">
          <div v-for="key in memberKeys" :key="key" class="groups__member">
            <div class="groups__member-head">
              <span class="groups__member-name">{{ memberLabel(key) }}</span>
              <Button
                type="button"
                icon="pi pi-times"
                text
                size="small"
                severity="secondary"
                :aria-label="t('admin.delete')"
                v-tooltip.top="t('admin.delete')"
                @click="memberKeys = memberKeys.filter((member) => member !== key)"
              />
            </div>
            <div class="groups__member-kinds">
              <label v-for="kind in form.kinds" :key="kind" class="groups__check">
                <Checkbox binary :modelValue="primary[key]?.includes(kind)" @update:modelValue="setPrimary(key, kind, $event)" />
                <span>{{ state.kindLabel(kind) }}</span>
              </label>
            </div>
          </div>
        </TransitionGroup>
        <div class="groups__pair">
          <UField :label="t('punishments.sale_enabled')" v-slot="{ id }">
            <Select
              v-model="form.unban.enabled"
              :inputId="id"
              :options="saleOptions"
              optionLabel="label"
              optionValue="value"
              :placeholder="t('punishments.inherit')"
              appendTo="body"
            />
          </UField>
          <UField :label="t('punishments.price_override')" v-slot="{ id }">
            <InputNumber
              v-model="form.unban.price"
              :inputId="id"
              :min="0"
              :max="PUNISHMENT_PRICE_MAX"
              :maxFractionDigits="PUNISHMENT_PRICE_FRACTION_DIGITS"
            />
          </UField>
        </div>
        <UCallout tone="info">{{ t('punishments.membership_hint') }}</UCallout>
        <Transition name="u-rise">
          <UCallout v-if="failure" tone="danger">{{ failure }}</UCallout>
        </Transition>
      </div>

      <template #footer>
        <Button
          v-if="form.revision"
          class="groups__remove"
          severity="danger"
          text
          icon="pi pi-trash"
          :disabled="busy"
          :label="t('punishments.remove_group')"
          @click="askRemove"
        />
        <Button :disabled="busy" :label="t('common.cancel')" severity="secondary" text @click="visible = false" />
        <Button :loading="busy" :disabled="!ready" :label="t('common.save')" icon="pi pi-check" @click="save" />
      </template>
    </Dialog>
  </div>
</template>

<script setup lang="ts">
import {
  PUNISHMENT_GROUP_DEFAULT_KINDS,
  PUNISHMENT_GROUP_ID_PATTERN,
  PUNISHMENT_KINDS,
  PUNISHMENT_PRICE_FRACTION_DIGITS,
  PUNISHMENT_PRICE_MAX,
} from '~/constants/punishments'
import type { PunishmentAdmin } from '~/composables/usePunishmentAdmin'
import type { PunishmentGroup } from '~/types/punishments'
import { saleRuleOptions } from '~/utils/punishments'

const MEMBER_SEPARATOR = '/'

const { state } = defineProps<{ state: PunishmentAdmin }>()

const { t } = useI18n()
const confirm = useConfirmAction()

const blankGroup = (): PunishmentGroup => ({
  id: '',
  name: '',
  kinds: [...PUNISHMENT_GROUP_DEFAULT_KINDS],
  enabled: true,
  revision: 0,
  members: [],
  unban: { enabled: null, price: null },
})

const visible = ref(false)
const busy = ref(false)
const failure = ref('')
const form = ref<PunishmentGroup>(blankGroup())
const memberKeys = ref<string[]>([])
const primary = ref<Record<string, string[]>>({})

const memberKey = (streamId: string, providerId: string) => `${streamId}${MEMBER_SEPARATOR}${providerId}`

const kinds = computed(() => PUNISHMENT_KINDS.map((value) => ({ value, label: state.kindLabel(value) })))
const saleOptions = computed(() => saleRuleOptions(t))
const idValid = computed(() => PUNISHMENT_GROUP_ID_PATTERN.test(form.value.id))
const ready = computed(() => idValid.value && Boolean(form.value.name.trim()))

const members = computed(() =>
  state.options.value.providers.flatMap((provider) => {
    const instance = state.options.value.instances.find((row) => row.id === provider.streamId)

    if (!instance || instance.retired) return []

    const label = `${instance.displayName || state.serverName(instance.serverId)} · ${instance.instanceId.slice(0, 8)} · ${provider.providerId}`

    return [{ key: memberKey(provider.streamId, provider.providerId), label }]
  }),
)

const memberLabel = (key: string) => members.value.find((member) => member.key === key)?.label || key

function edit(group?: PunishmentGroup) {
  form.value = group ? JSON.parse(JSON.stringify(group)) : blankGroup()
  memberKeys.value = (group?.members || []).map((member) => memberKey(member.streamId, member.providerId))
  primary.value = Object.fromEntries(
    (group?.members || []).map((member) => [memberKey(member.streamId, member.providerId), [...member.primaryKinds]]),
  )
  failure.value = ''
  visible.value = true
}

function setPrimary(key: string, kind: string, enabled: boolean) {
  const current = primary.value[key] || []

  primary.value[key] = enabled ? [...new Set([...current, kind])] : current.filter((value) => value !== kind)
}

function askRemove() {
  confirm.remove({
    header: t('punishments.remove_group'),
    message: t('punishments.remove_group_hint'),
    accept: remove,
  })
}

async function remove() {
  if (busy.value) return

  busy.value = true

  try {
    await state.action('post', `/groups/${form.value.id}/remove`, { revision: form.value.revision })
    visible.value = false
  } catch {
    failure.value = state.error.value
  } finally {
    busy.value = false
  }
}

async function save() {
  if (busy.value || !ready.value) return

  busy.value = true
  failure.value = ''

  try {
    const payload = {
      ...form.value,
      members: memberKeys.value.map((key) => {
        const [streamId, providerId] = key.split(MEMBER_SEPARATOR)

        return { streamId, providerId, primaryKinds: (primary.value[key] || []).filter((kind) => form.value.kinds.includes(kind)) }
      }),
    }

    await state.action('put', '/groups', payload)
    visible.value = false
  } catch {
    failure.value = state.error.value
  } finally {
    busy.value = false
  }
}
</script>

<style scoped>
.groups {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.groups__intro {
  display: flex;
  align-items: center;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 12px;
}

.groups__intro p {
  flex: 1 1 320px;
  max-width: 70ch;
}

.groups__grid {
  position: relative;
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(min(100%, 320px), 1fr));
  gap: 16px;
}

.groups__card,
.groups__form,
.groups__members {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.groups__members {
  position: relative;
  gap: 8px;
}

.groups__facts {
  display: flex;
  flex-direction: column;
  gap: 4px;
  margin: 0;
  padding: 0;
  font-size: var(--u-t-sm);
  list-style: none;
}

.groups__kinds,
.groups__member-kinds {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

.groups__check {
  display: flex;
  align-items: center;
  gap: 10px;
  font-size: var(--u-t-sm);
}

.groups__member {
  display: flex;
  flex-direction: column;
  gap: 8px;
  padding: 10px 12px;
  border: 1px solid var(--u-line);
  border-radius: var(--u-r-control);
  background: var(--u-panel-sunken);
}

.groups__member-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
}

.groups__member-name {
  min-width: 0;
  font-size: var(--u-t-sm);
  font-weight: 600;
  overflow-wrap: anywhere;
}

.groups__pair {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 16px;
}

.groups__form :deep(.p-select),
.groups__form :deep(.p-multiselect),
.groups__form :deep(.p-inputnumber) {
  width: 100%;
}

.groups__remove {
  margin-right: auto;
}

@media (max-width: 640px) {
  .groups__pair {
    grid-template-columns: minmax(0, 1fr);
  }
}
</style>
