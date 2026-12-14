<template>
  <VeeForm v-slot="{ meta }" as="div">
    <Dialog class="u-dialog-sm" v-model:visible="visible" modal :header="t('admin.language')">
      <div class="locales-language">
        <UFormField
          v-model="draft.code"
          name="code"
          :label="t('admin.code')"
          :rules="{ required: true, regex: LOCALE_CODE_PATTERN }"
          :hint="t('admin.locale_code_hint')"
          :disabled="editing"
          required
          v-slot="{ id, value, update, blur, disabled }"
        >
          <InputText
            :id="id"
            :modelValue="value"
            :disabled="disabled"
            class="u-mono"
            autocomplete="off"
            @update:modelValue="update"
            @blur="blur"
          />
        </UFormField>
        <UFormField
          v-model="draft.name"
          name="name"
          :label="t('admin.name')"
          rules="required"
          :hint="t('admin.locale_name_hint')"
          v-slot="{ id, value, update, blur }"
        >
          <InputText :id="id" :modelValue="value" placeholder="Deutsch" autocomplete="off" @update:modelValue="update" @blur="blur" />
        </UFormField>
        <UField :label="t('admin.order')" :hint="t('admin.order_hint')" v-slot="{ id }">
          <InputNumber v-model="draft.priority" :inputId="id" :useGrouping="false" />
        </UField>
        <div class="locales-language__check">
          <Checkbox v-model="draft.enabled" inputId="locale-enabled" binary :disabled="draft.is_default" />
          <label for="locale-enabled">{{ t('admin.show_on_site') }}</label>
        </div>
        <div class="locales-language__check">
          <Checkbox v-model="draft.is_default" inputId="locale-default" binary />
          <label for="locale-default">{{ t('admin.default_language') }}</label>
        </div>
      </div>
      <template #footer>
        <Button :disabled="saving" :label="t('common.cancel')" severity="secondary" text @click="visible = false" />
        <Button :loading="saving" :disabled="!meta.valid" :label="t('common.save')" icon="pi pi-check" @click="submit" />
      </template>
    </Dialog>
  </VeeForm>
</template>

<script setup lang="ts">
import { Form as VeeForm } from 'vee-validate'
import { LOCALE_CODE_PATTERN } from '~/constants/content'
import { blankLanguage } from '~/composables/useLocaleLanguages'
import type { LocaleRow } from '~/types/content'

const props = defineProps<{
  language: LocaleRow | null
  priority: number
  saving: boolean
  save: (language: LocaleRow, editing: boolean) => Promise<boolean>
}>()
const visible = defineModel<boolean>('visible', { default: false })

const { t } = useI18n()

const draft = ref<LocaleRow>(blankLanguage())
const editing = computed(() => Boolean(props.language))

watch(visible, (open) => {
  if (open) draft.value = props.language ? { ...props.language } : blankLanguage(props.priority)
})

async function submit() {
  if (await props.save(draft.value, editing.value)) visible.value = false
}
</script>

<style scoped>
.locales-language {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.locales-language__check {
  display: flex;
  align-items: center;
  gap: 10px;
}
</style>
