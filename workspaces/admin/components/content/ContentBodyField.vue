<template>
  <UFormField
    v-model="content"
    :name="name"
    :label="label"
    :rules="rules"
    :hint="mode === 'html' ? t('admin.html_sanitize_hint') : undefined"
  >
    <template #label-end>
      <SelectButton
        v-model="mode"
        class="content-body__mode"
        :options="modeOptions"
        optionLabel="label"
        optionValue="value"
        :allowEmpty="false"
        :aria-label="t('admin.layout_mode')"
      />
    </template>
    <template #default="{ id, value, update, blur }">
      <RichEditor v-if="mode === 'visual'" :modelValue="value" height="clamp(13rem, 30dvh, 25rem)" @update:modelValue="update" />
      <Textarea v-else :id="id" :modelValue="value" class="u-mono" rows="12" spellcheck="false" @update:modelValue="update" @blur="blur" />
    </template>
  </UFormField>
</template>

<script setup lang="ts">
import { CONTENT_MODES } from '~/constants/content'
import type { ContentMode } from '~/types/content'

defineProps<{ name: string; label: string; rules?: string }>()

const content = defineModel<string | null>({ default: null })
const mode = defineModel<ContentMode>('mode', { default: 'visual' })

const { t } = useI18n()

const modeOptions = computed(() => CONTENT_MODES.map((option) => ({ ...option, label: t(option.label) })))
</script>

<style scoped>
.content-body__mode {
  margin-left: auto;
}
</style>
