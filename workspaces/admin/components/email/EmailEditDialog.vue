<template>
  <VeeForm v-slot="{ meta }" as="div">
    <SectionedDialog v-model:visible="visible" v-model="section" :sections="sections" :header="t('admin.email_dialog')" size="lg" closable>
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
        <UFormField v-model="email.title" name="title" :label="t('admin.heading')" rules="required" v-slot="{ id, value, update, blur }">
          <InputText :id="id" :modelValue="value" @update:modelValue="update" @blur="blur" />
        </UFormField>
        <UField :label="t('admin.content')">
          <EmailTemplateEditor :key="email.id" v-model="email.content" :templateId="email.id" />
        </UField>
      </template>

      <template #translation>
        <ContentTranslationFields :key="translations.locale" :translations="translations" :emailTemplateId="email.id" />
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
import { CONTENT_SECTIONS } from '~/constants/content'
import type { EmailRow } from '~/types/content'
import { omitKeys } from '~/utils/entity'

const emit = defineEmits<{ saved: [] }>()
const visible = defineModel<boolean>('visible', { default: false })

const { t } = useI18n()
const { $api } = useNuxtApp()
const notify = useNotify()
const translations = useContentTranslations('email_message')
const { saving, run } = useSaveAction()

const section = ref('main')
const email = ref<Pick<EmailRow, 'id' | 'title' | 'content'>>({ id: '', title: '', content: '' })

const sections = computed(() => [
  { ...CONTENT_SECTIONS.main, hidden: !translations.isDefault },
  { ...CONTENT_SECTIONS.translation, hidden: translations.isDefault },
])

async function open(row: EmailRow) {
  email.value = { id: row.id, title: row.title, content: row.content }
  translations.attach(email.value)
  try {
    await translations.load(row.id)
  } catch (error) {
    notify.error(error)
    return
  }
  section.value = 'main'
  visible.value = true
}

async function save() {
  const done = await run(
    async () => {
      await $api.patch(`/admin/email/${email.value.id}`, omitKeys(email.value, ['id']))
      await translations.save(email.value.id)
    },
    { success: 'admin.email_updated', failure: 'admin.invalid_data' },
  )
  if (!done) return
  visible.value = false
  emit('saved')
}

defineExpose({ open })
</script>
