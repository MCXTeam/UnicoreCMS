<template>
  <VeeForm v-slot="{ meta }" as="div">
    <SectionedDialog v-model:visible="visible" v-model="section" :sections="sections" :header="t('admin.page_dialog')" size="lg" closable>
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
        <UFormField
          v-model="page.path"
          name="path"
          :label="t('admin.path')"
          :rules="{ required: true, regex: PAGE_PATH_PATTERN, max: PAGE_PATH_MAX_LENGTH }"
          required
          v-slot="{ id, value, update, blur }"
        >
          <InputText :id="id" :modelValue="value" @update:modelValue="update" @blur="blur" />
        </UFormField>
        <UFormField v-model="page.title" name="title" :label="t('admin.heading')" rules="required" v-slot="{ id, value, update, blur }">
          <InputText :id="id" :modelValue="value" @update:modelValue="update" @blur="blur" />
        </UFormField>
        <UField :hint="page.full_size ? t('admin.full_size_hint') : undefined">
          <div class="pages-dialog__check">
            <Checkbox :modelValue="page.full_size" inputId="page-full-size" binary @update:modelValue="setFullSize" />
            <label for="page-full-size">{{ t('admin.page_full_size') }}</label>
          </div>
        </UField>
        <UField :label="t('admin.meta_description')" v-slot="{ id }">
          <Textarea :id="id" v-model="page.description" autoResize rows="2" />
        </UField>
      </template>

      <template #content>
        <ContentBodyField v-model="page.content" v-model:mode="mode" name="content" :label="t('admin.content')" />
      </template>

      <template #extra>
        <ContentCodeFields v-model:css="page.custom_css" v-model:js="page.custom_js" cssHint="admin.custom_css_hint" />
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
import { PAGE_PATH_MAX_LENGTH, PAGE_PATH_PATTERN } from 'unicore-common/validation'
import { CONTENT_SECTIONS } from '~/constants/content'
import type { ContentMode, PageDraft, PageRow } from '~/types/content'
import { blankPage, pageConflictKey, pageUpdatePayload } from '~/utils/content'
import { pickReturned } from '~/utils/entity'

const emit = defineEmits<{ saved: [] }>()
const visible = defineModel<boolean>('visible', { default: false })

const { t } = useI18n()
const { $api } = useNuxtApp()
const notify = useNotify()
const translations = useContentTranslations('page')
const { saving, run } = useSaveAction()
const { canCode } = useAccess({ canCode: 'panel.pages.code' })

const page = ref<PageDraft>(blankPage())
const section = ref('main')
const mode = ref<ContentMode>('visual')

const updating = computed(() => page.value.id !== null)
const setFullSize = useFullSizeContent(page, 'content', mode)

const sections = computed(() => {
  const original = translations.isDefault
  return [
    { ...CONTENT_SECTIONS.main, hidden: !original },
    { ...CONTENT_SECTIONS.content, hidden: !original },
    { ...CONTENT_SECTIONS.extra, hidden: !original || !canCode.value },
    { ...CONTENT_SECTIONS.translation, hidden: original },
  ]
})

async function open(row: PageRow | null = null) {
  try {
    const loaded = row ? (await $api.get(`/pages/${row.id}`)).data : null
    page.value = loaded ? pickReturned(blankPage(), loaded) : blankPage()
    translations.attach(page.value)
    await translations.load(row ? row.id : null)
  } catch (error) {
    notify.error(error)
    return
  }
  mode.value = 'visual'
  section.value = 'main'
  visible.value = true
}

async function persist(): Promise<number> {
  if (page.value.id !== null) {
    await $api.patch(`/pages/${page.value.id}`, pageUpdatePayload(page.value))
    return page.value.id
  }
  return (await $api.post('/pages', page.value)).data.id
}

async function save() {
  const creating = !updating.value
  const done = await run(async () => translations.save(await persist()), {
    success: creating ? 'admin.page_created' : 'admin.page_updated',
    failure: 'admin.invalid_data',
    exact: pageConflictKey,
  })
  if (!done) return
  visible.value = false
  emit('saved')
}

defineExpose({ open })
</script>

<style scoped>
.pages-dialog__check {
  display: flex;
  align-items: center;
  gap: 10px;
}
</style>
