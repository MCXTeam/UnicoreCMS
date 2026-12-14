<template>
  <div class="translation-fields">
    <TransitionGroup name="u-list">
      <UField v-for="field in translations.visible" :key="field.path">
        <template #label>
          {{ t(field.label) }}
          <span v-if="field.row" class="translation-fields__row u-num">{{ field.row }}</span>
        </template>
        <template #default="{ id }">
          <div class="translation-fields__original" :class="{ 'is-html': field.type === 'html' }">
            <span v-if="!translations.original(field.path)" class="translation-fields__empty">{{ t('admin.original_empty') }}</span>
            <EmailTemplatePreview v-else-if="field.type === 'email-html'" :content="translations.original(field.path)" />
            <div v-else-if="field.type === 'html'" v-html="$sanitize(translations.original(field.path))" />
            <span v-else>{{ translations.original(field.path) }}</span>
          </div>
          <EmailTemplateEditor
            v-if="field.type === 'email-html'"
            :modelValue="translations.fields[field.path]"
            :templateId="emailTemplateId"
            @update:modelValue="translations.setField(field.path, $event)"
          />
          <RichEditor
            v-else-if="field.type === 'html'"
            :modelValue="translations.fields[field.path]"
            height="260px"
            @update:modelValue="translations.setField(field.path, $event)"
          />
          <Textarea
            v-else-if="field.type === 'textarea'"
            :id="id"
            :modelValue="translations.fields[field.path]"
            autoResize
            rows="2"
            @update:modelValue="translations.setField(field.path, $event ?? '')"
          />
          <InputText
            v-else
            :id="id"
            :modelValue="translations.fields[field.path]"
            @update:modelValue="translations.setField(field.path, $event ?? '')"
          />
        </template>
      </UField>
    </TransitionGroup>
    <UEmpty v-if="!translations.visible.length" icon="pi pi-language" :title="t('admin.nothing_to_translate')" />
  </div>
</template>

<script setup lang="ts">
import type { useContentTranslations } from '~/composables/useContentTranslations'

withDefaults(defineProps<{ translations: ReturnType<typeof useContentTranslations>; emailTemplateId?: string }>(), { emailTemplateId: '' })

const { t } = useI18n()
const { $sanitize } = useNuxtApp()
</script>

<style scoped>
.translation-fields {
  display: flex;
  flex-direction: column;
  gap: 18px;
}

.translation-fields__row {
  margin-left: 6px;
  padding: 1px 7px;
  border-radius: var(--u-r-tag);
  background: var(--u-neutral-soft);
  color: var(--u-neutral-text);
  font-size: var(--u-t-xs);
}

.translation-fields__original {
  padding: 8px 12px;
  border-left: 2px solid var(--u-line-strong);
  border-radius: 0 var(--u-r-inner) var(--u-r-inner) 0;
  background: var(--u-panel-sunken);
  color: var(--u-ink-2);
  font-size: var(--u-t-sm);
  white-space: pre-wrap;
  overflow-wrap: anywhere;
}

.translation-fields__original.is-html {
  max-height: 192px;
  overflow-y: auto;
  white-space: normal;
}

.translation-fields__empty {
  color: var(--u-ink-3);
  font-style: italic;
}
</style>
