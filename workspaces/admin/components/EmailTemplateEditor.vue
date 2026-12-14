<template>
  <div class="email-editor">
    <SelectButton
      v-model="mode"
      :options="modeOptions"
      optionValue="value"
      :allowEmpty="false"
      :aria-label="t('admin.email_editor_mode')"
      class="email-editor__modes"
    >
      <template #option="{ option }">
        <i :class="option.icon" aria-hidden="true" />
        <span>{{ option.label }}</span>
      </template>
    </SelectButton>
    <p class="email-editor__hint">
      {{ t('admin.email_variables') }} <code class="u-mono">{{ variables.join(' ') }}</code>
    </p>
    <Transition name="u-fade" mode="out-in">
      <div v-if="mode === 'preview'" key="preview" class="email-editor__pane">
        <p class="email-editor__hint">{{ t('admin.email_preview_hint') }}</p>
        <EmailTemplatePreview :content="modelValue" />
      </div>
      <Textarea
        v-else-if="mode === 'html'"
        key="html"
        class="email-editor__source u-mono"
        :modelValue="modelValue || ''"
        :aria-label="t('admin.email_html_source')"
        spellcheck="false"
        autocapitalize="off"
        autocomplete="off"
        :rows="EMAIL_EDITOR_ROWS"
        @update:modelValue="emit('update:modelValue', $event ?? '')"
      />
      <RichEditor v-else key="simple" :modelValue="modelValue" height="400px" @update:modelValue="emit('update:modelValue', $event)" />
    </Transition>
  </div>
</template>

<script setup lang="ts">
import { EMAIL_MODES, EMAIL_EDITOR_ROWS, type EmailMode } from '~/constants/content'
import { EMAIL_VARIABLES, isSimpleEmailTemplate } from '~/utils/email-preview'

const props = defineProps<{ modelValue?: string | null; templateId?: string }>()
const emit = defineEmits<{ 'update:modelValue': [value: string] }>()

const { t } = useI18n()

const mode = ref<EmailMode>('preview')

const simpleAllowed = computed(() => mode.value === 'simple' || isSimpleEmailTemplate(props.modelValue || ''))
const modeOptions = computed(() =>
  EMAIL_MODES.filter((option) => option.value !== 'simple' || simpleAllowed.value).map((option) => ({ ...option, label: t(option.label) })),
)
const variables = computed(() => ['SITENAME', 'USERNAME', ...(EMAIL_VARIABLES[props.templateId || ''] || [])].map((key) => `{${key}}`))

watch(
  () => props.templateId,
  () => {
    mode.value = 'preview'
  },
)
</script>

<style scoped>
.email-editor {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 12px;
  min-width: 0;
}

.email-editor__pane,
.email-editor__source {
  align-self: stretch;
  min-width: 0;
}

.email-editor__modes :deep(.p-togglebutton-content) {
  display: flex;
  align-items: center;
  gap: 8px;
}

.email-editor__hint {
  color: var(--u-ink-2);
  font-size: var(--u-t-sm);
  line-height: 1.45;
  overflow-wrap: anywhere;
}

.email-editor__pane {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.email-editor__source {
  display: block;
  width: 100%;
  min-height: 400px;
  resize: vertical;
  line-height: 1.5;
  tab-size: 2;
}
</style>
