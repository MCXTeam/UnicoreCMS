<template>
  <VeeForm v-slot="{ meta }" as="div">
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
        <UFormField v-model="mod.name" name="name" :label="t('admin.name')" rules="required" v-slot="{ id, value, update, blur }">
          <InputText :id="id" :modelValue="value" @update:modelValue="update" @blur="blur" />
        </UFormField>
        <UFormField v-model="mod.link" name="link" :label="t('admin.link')" rules="url" v-slot="{ id, value, update, blur }">
          <InputText :id="id" :modelValue="value" placeholder="https://" @update:modelValue="update" @blur="blur" />
        </UFormField>
        <UField :label="t('admin.description')">
          <RichEditor v-model="mod.description" height="220px" />
        </UField>
      </template>

      <template #translation>
        <ContentTranslationFields :translations="translations" />
      </template>

      <template #footer>
        <Button :disabled="saving" :label="t('common.cancel')" severity="secondary" text @click="visible = false" />
        <Button :loading="saving" :disabled="!meta.valid" :label="t('common.save')" icon="pi pi-check" @click="save" />
      </template>
    </SectionedDialog>
  </VeeForm>
</template>

<script setup lang="ts">
import { Form as VeeForm } from 'vee-validate'
import { blankMod, MOD_SECTIONS } from '~/constants/servers'
import type { ModForm, ModRow } from '~/types/servers'

const emit = defineEmits<{ saved: [] }>()

const { t } = useI18n()
const { $api } = useNuxtApp()
const notify = useNotify()
const translations = useContentTranslations('mod')

const visible = ref(false)
const section = ref('main')
const saving = ref(false)
const mod = ref<ModForm>(blankMod())
const header = useDialogHeader('admin.dialog_new_mod', visible, () => ({
  id: mod.value.id,
  editing: mod.value.id !== null,
  name: mod.value.name,
}))

const sections = computed(() => MOD_SECTIONS.map((item) => ({ ...item, hidden: item.original !== translations.isDefault })))

async function open(row: ModRow | null = null) {
  try {
    mod.value = row ? modFormFrom(row) : blankMod()
    section.value = 'main'
    translations.attach(mod.value)
    await translations.load(row ? row.id : null)
    visible.value = true
  } catch (error) {
    notify.error(error)
  }
}

async function save() {
  const creating = mod.value.id === null
  saving.value = true

  try {
    const id = creating ? (await $api.post<{ id: number }>('/servers/mods', modPayload(mod.value))).data.id : mod.value.id
    if (!creating) await $api.patch(`/servers/mods/${id}`, modPayload(mod.value))
    await translations.save(id as number)
    notify.success(t(creating ? 'admin.mod_created' : 'admin.mod_updated'))
    visible.value = false
    emit('saved')
  } catch (error) {
    notify.error(error, 'admin.invalid_data')
  } finally {
    saving.value = false
  }
}

defineExpose({ open })
</script>
