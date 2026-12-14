<template>
  <VeeForm v-slot="{ meta }" as="div">
    <SectionedDialog v-model:visible="visible" v-model="section" :sections="sections" :header="header" size="sm" closable>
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
        <UFormField v-model="category.name" name="name" :label="t('admin.name')" rules="required" v-slot="{ id, value, update, blur }">
          <InputText :id="id" :modelValue="value" @update:modelValue="update" @blur="blur()" />
        </UFormField>
        <UField :label="t('admin.description')" v-slot="{ id }">
          <Textarea v-model="category.description" :id="id" autoResize rows="5" />
        </UField>
        <UField :label="t('admin.priority_sort')" v-slot="{ id }">
          <InputNumber v-model="category.priority" :inputId="id" />
        </UField>
      </template>

      <template #translation>
        <ContentTranslationFields :translations="translations" />
      </template>

      <template #footer>
        <Button :disabled="busy" :label="t('common.cancel')" severity="secondary" text @click="visible = false" />
        <Button :loading="busy" :disabled="!meta.valid" :label="t('common.save')" icon="pi pi-check" @click="save" />
      </template>
    </SectionedDialog>
  </VeeForm>
</template>

<script setup lang="ts">
import { Form as VeeForm } from 'vee-validate'
import { blankCategory } from '~/constants/store-category'
import type { StoreCategory, StoreCategoryRow } from '~/types/store'

const emit = defineEmits<{ saved: [] }>()
const visible = defineModel<boolean>('visible', { default: false })

const { t } = useI18n()
const { $api } = useNuxtApp()
const notify = useNotify()
const translations = useContentTranslations('category')

const category = ref<StoreCategory>(blankCategory())
const header = useDialogHeader('admin.dialog_new_category', visible, () => ({
  id: category.value.id,
  editing: Boolean(category.value.id),
  name: category.value.name,
}))
const section = ref('main')
const busy = ref(false)

const sections = computed(() => [
  { key: 'main', label: 'admin.section_main', icon: 'pi pi-info-circle', hidden: !translations.isDefault },
  { key: 'translation', label: 'admin.section_translation', icon: 'pi pi-language', hidden: translations.isDefault },
])

async function open(row: StoreCategoryRow | null = null) {
  busy.value = true
  section.value = 'main'
  const blank = blankCategory()
  category.value = row
    ? { ...blank, ...Object.fromEntries(Object.keys(blank).map((key) => [key, row[key as keyof StoreCategory]])) }
    : blank
  translations.attach(category.value)
  try {
    await translations.load(row ? row.id : null)
    visible.value = true
  } catch (error) {
    notify.error(error)
  } finally {
    busy.value = false
  }
}

async function save() {
  busy.value = true
  const creating = !category.value.id
  try {
    const payload = categoryPayload(category.value)
    let savedId = category.value.id
    if (creating) savedId = (await $api.post('/store/categories', payload)).data.id
    else await $api.patch(`/store/categories/${savedId}`, payload)
    await translations.save(savedId as number)
    notify.success(t(creating ? 'admin.category_created' : 'admin.category_updated'))
    visible.value = false
    emit('saved')
  } catch (error) {
    notify.error(error, 'admin.invalid_data')
  } finally {
    busy.value = false
  }
}

defineExpose({ open })
</script>
