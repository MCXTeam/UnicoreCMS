<template>
  <VeeForm v-slot="{ meta }" as="div">
    <UAccessScope entity="donate_permission" :creating="!updating">
      <SectionedDialog v-model:visible="visible" v-model="section" :sections="sections" :header="header" size="md" closable>
        <template #before>
          <LocaleEditorBar
            v-model="translations.locale"
            :locales="translations.locales"
            :status="translations.status"
            :isDefault="translations.isDefault"
            @copy="translations.copyFromDefault()"
          />
        </template>

        <template #main>
          <UFormField v-model="form.name" name="name" :label="t('admin.name')" rules="required" v-slot="{ id, value, update, blur }">
            <InputText :id="id" :modelValue="value" @update:modelValue="update" @blur="blur()" />
          </UFormField>
          <UFormField v-model="form.type" name="type" :label="t('admin.type')" rules="required" v-slot="{ id, value, update }">
            <Select
              :inputId="id"
              :modelValue="value"
              :options="typeOptions"
              optionLabel="label"
              optionValue="value"
              appendTo="body"
              @update:modelValue="update"
            />
          </UFormField>
          <UField :label="t('admin.available_periods')" v-slot="{ id }">
            <DonateOptionPicker v-model="form.periods" :inputId="id" :options="periods" :placeholder="t('admin.choose_periods')" />
          </UField>
          <Transition name="u-rise">
            <div v-if="serverBound" class="permission-dialog__bound">
              <UField
                :label="t('admin.servers')"
                required
                :error="form.servers.length ? null : t('admin.servers_required')"
                v-slot="{ id }"
              >
                <StoreServerPicker v-model="form.servers" :inputId="id" :options="serverOptions" :placeholder="t('admin.choose_servers')" />
              </UField>
              <UField :label="t('admin.rights')" v-slot="{ id }">
                <AutoComplete v-model="form.perms" :inputId="id" multiple :typeahead="false" :placeholder="t('admin.choose_permissions')" />
              </UField>
            </div>
          </Transition>
          <Transition name="u-rise">
            <UField v-if="form.type === WEB_PERMISSION_TYPE" :label="t('admin.web_rights')" field="web_perms" v-slot="{ disabled }">
              <PermissionsPicker v-model="form.web_perms" only="player" :disabled="disabled" />
            </UField>
          </Transition>
          <DonateRoleSelect v-model="form.web_role_id" :roles="roles" />
          <Transition name="u-rise">
            <UField v-if="form.type === KIT_PERMISSION_TYPE" :label="t('admin.linked_kits')" v-slot="{ id }">
              <DonateOptionPicker v-model="form.kits" :inputId="id" :options="kits" :placeholder="t('admin.choose_kits')" />
            </UField>
          </Transition>
        </template>

        <template #content>
          <UField :label="t('admin.description')">
            <RichEditor v-model="form.description" height="200px" />
          </UField>
        </template>

        <template #price>
          <DonatePriceFields v-model="form" prefix="permission" />
        </template>

        <template #translation>
          <ContentTranslationFields :translations="translations" />
        </template>

        <template #footer>
          <Button :disabled="saving" :label="t('common.cancel')" severity="secondary" text @click="visible = false" />
          <Button :loading="saving" :disabled="!meta.valid || !serversFilled" :label="t('common.save')" icon="pi pi-check" @click="save" />
        </template>
      </SectionedDialog>
    </UAccessScope>
  </VeeForm>
</template>

<script setup lang="ts">
import { Form as VeeForm } from 'vee-validate'
import {
  DONATE_URLS,
  KIT_PERMISSION_TYPE,
  PERMISSION_TYPES,
  SERVER_BOUND_TYPES,
  WEB_PERMISSION_TYPE,
  blankPermission,
  donateSections,
} from '~/constants/donate'
import { permissionPayload } from '~/utils/donate'
import { idsOf, matchMany, pickKnown } from '~/utils/entity'
import type { DonateKitRow, DonatePeriodRow, DonatePermission, DonateRole, DonateServer } from '~/types/donate'

const props = defineProps<{
  servers: DonateServer[]
  periods: DonatePeriodRow[]
  kits: DonateKitRow[]
  roles: DonateRole[]
  canWeb: boolean
}>()
const emit = defineEmits<{ saved: [] }>()

const { t } = useI18n()

const { form, visible, section, saving, updating, translations, serverChoices, open, save } = useDonateEditor<DonatePermission>({
  url: DONATE_URLS.permissions,
  translationEntity: 'donate_permission',
  blank: blankPermission,
  hydrate: (source) => {
    const permission = pickKnown(blankPermission(), source)
    return {
      ...permission,
      servers: matchMany(props.servers, permission.servers),
      periods: matchMany(props.periods, permission.periods),
      kits: matchMany(props.kits, permission.kits),
    }
  },
  payload: permissionPayload,
  messages: { created: 'admin.permission_created', updated: 'admin.permission_updated' },
  onSaved: () => emit('saved'),
  serverScope: {
    create: 'panel.donate.permissions.create',
    update: 'panel.donate.permissions.update',
    attached: (permission) => idsOf(permission.servers),
  },
})
const header = useDialogHeader('admin.dialog_new_permission', visible, () => ({
  id: form.value.id,
  editing: updating.value,
  name: form.value.name,
}))

const sections = computed(() => donateSections(translations.isDefault))
const serverOptions = computed(() => serverChoices(props.servers))
const serverBound = computed(() => SERVER_BOUND_TYPES.includes(form.value.type))
const serversFilled = computed(() => !serverBound.value || form.value.servers.length > 0)
const typeOptions = computed(() =>
  PERMISSION_TYPES.filter((type) => props.canWeb || type.value !== WEB_PERMISSION_TYPE).map((type) => ({ ...type, label: t(type.label) })),
)

defineExpose({ open })
</script>

<style scoped>
.permission-dialog__bound {
  display: flex;
  flex-direction: column;
  gap: 16px;
}
</style>
