<template>
  <VeeForm v-slot="{ meta }" as="div">
    <UAccessScope entity="donate_group" :creating="!updating">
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
          <UFormField
            v-model="form.ingame_id"
            name="ingame_id"
            :label="t('admin.ingame_id')"
            rules="required"
            v-slot="{ id, value, update, blur }"
          >
            <InputText :id="id" :modelValue="value" @update:modelValue="update" @blur="blur()" />
          </UFormField>
          <UField :label="t('admin.servers')" required :error="form.servers.length ? null : t('admin.servers_required')" v-slot="{ id }">
            <StoreServerPicker v-model="form.servers" :inputId="id" :options="serverOptions" :placeholder="t('admin.choose_servers')" />
          </UField>
          <UField :label="t('admin.available_periods')" v-slot="{ id }">
            <DonateOptionPicker v-model="form.periods" :inputId="id" :options="periods" :placeholder="t('admin.choose_periods')" />
          </UField>
          <UField :label="t('admin.menu_kits')" v-slot="{ id }">
            <DonateOptionPicker v-model="form.kits" :inputId="id" :options="kits" :placeholder="t('admin.choose_kits')" />
          </UField>
          <UField :label="t('admin.inject_web_rights')" field="web_perms" v-slot="{ disabled }">
            <PermissionsPicker v-model="form.web_perms" only="player" :disabled="disabled" />
          </UField>
          <DonateRoleSelect v-model="form.web_role_id" :roles="roles" />
          <Transition name="u-rise">
            <UField v-if="staffRole" :label="t('admin.staff_color')" :hint="t('admin.staff_color_hint')" v-slot="{ id, disabled }">
              <UColorInput v-model="form.color" :inputId="id" :placeholder="t('admin.role_color_empty')" :disabled="disabled" />
            </UField>
          </Transition>
        </template>

        <template #content>
          <UField :label="t('admin.description')">
            <RichEditor v-model="form.description" height="200px" />
          </UField>
          <DonateFeaturesEditor v-model="form.features" />
        </template>

        <template #price>
          <DonatePriceFields v-model="form" prefix="group" />
        </template>

        <template #translation>
          <ContentTranslationFields :translations="translations" />
        </template>

        <template #footer>
          <Button :disabled="saving" :label="t('common.cancel')" severity="secondary" text @click="visible = false" />
          <Button
            :loading="saving"
            :disabled="!meta.valid || !form.servers.length"
            :label="t('common.save')"
            icon="pi pi-check"
            @click="save"
          />
        </template>
      </SectionedDialog>
    </UAccessScope>
  </VeeForm>
</template>

<script setup lang="ts">
import { Form as VeeForm } from 'vee-validate'
import { DONATE_URLS, blankGroup, donateSections } from '~/constants/donate'
import { groupPayload } from '~/utils/donate'
import { idsOf, matchMany, pickKnown } from '~/utils/entity'
import type { DonateGroup, DonateKitRow, DonatePeriodRow, DonateRole, DonateServer } from '~/types/donate'

const props = defineProps<{ servers: DonateServer[]; periods: DonatePeriodRow[]; kits: DonateKitRow[]; roles: DonateRole[] }>()
const emit = defineEmits<{ saved: [] }>()

const { t } = useI18n()

const { form, visible, section, saving, updating, translations, serverChoices, open, save } = useDonateEditor<DonateGroup>({
  url: DONATE_URLS.groups,
  translationEntity: 'donate_group',
  blank: blankGroup,
  hydrate: (source) => {
    const group = pickKnown(blankGroup(), source)
    return {
      ...group,
      features: group.features ?? [],
      servers: matchMany(props.servers, group.servers),
      periods: matchMany(props.periods, group.periods),
      kits: matchMany(props.kits, group.kits),
    }
  },
  payload: groupPayload,
  messages: { created: 'admin.group_created', updated: 'admin.group_updated' },
  onSaved: () => emit('saved'),
  serverScope: { create: 'panel.donate.groups.create', update: 'panel.donate.groups.update', attached: (group) => idsOf(group.servers) },
})
const header = useDialogHeader('admin.dialog_new_group', visible, () => ({
  id: form.value.id,
  editing: updating.value,
  name: form.value.name,
}))

const sections = computed(() => donateSections(translations.isDefault))
const serverOptions = computed(() => serverChoices(props.servers))
const staffRole = computed(() => Boolean(props.roles.find((role) => role.id === form.value.web_role_id)?.staff))

defineExpose({ open })
</script>
