<template>
  <div class="setting" :class="{ 'is-toggle': field.type === 'boolean' }">
    <div class="setting__text">
      <label :for="id" class="setting__label">
        <Transition name="u-fade">
          <span v-if="changed" v-tooltip.top="t('settings.changed')" class="setting__dot" role="img" :aria-label="t('settings.changed')" />
        </Transition>
        {{ label }}
      </label>
      <p v-if="field.hint" :id="`${id}-hint`" class="setting__hint">{{ t(field.hint) }}</p>
      <span v-if="technical" class="setting__key u-mono">{{ field.key }}</span>
    </div>
    <div class="setting__control">
      <div class="setting__row">
        <ToggleSwitch
          v-if="field.type === 'boolean'"
          :inputId="id"
          :modelValue="modelValue === 'true' || modelValue === '1'"
          :disabled="disabled"
          :aria-describedby="describedBy"
          @update:modelValue="emit('update:modelValue', String($event))"
        />
        <Select
          v-else-if="field.type === 'select'"
          :inputId="id"
          :modelValue="modelValue"
          :options="options"
          optionLabel="label"
          optionValue="value"
          :disabled="disabled"
          :invalid="!!error"
          :aria-describedby="describedBy"
          @update:modelValue="emit('update:modelValue', $event ?? '')"
        />
        <Textarea
          v-else-if="field.input === 'textarea'"
          :id="id"
          :modelValue="modelValue || ''"
          :disabled="disabled"
          :invalid="!!error"
          :aria-describedby="describedBy"
          rows="3"
          autoResize
          @update:modelValue="emit('update:modelValue', $event ?? '')"
        />
        <InputGroup v-else>
          <InputText
            :id="id"
            :class="{ 'u-num': field.type === 'number' }"
            :modelValue="modelValue ?? ''"
            :type="field.type === 'number' ? 'number' : 'text'"
            :inputmode="field.type === 'number' ? 'decimal' : undefined"
            :min="field.min"
            :max="field.max"
            :step="field.integer ? 1 : 'any'"
            :maxlength="field.maxLength"
            :placeholder="field.placeholder"
            :disabled="disabled"
            :invalid="!!error"
            :aria-describedby="describedBy"
            @update:modelValue="emit('update:modelValue', $event ?? '')"
          />
          <InputGroupAddon v-if="field.unit">{{ t(field.unit) }}</InputGroupAddon>
        </InputGroup>
        <Button
          v-if="canRestore"
          v-tooltip.top="t('settings.use_default')"
          type="button"
          icon="pi pi-undo"
          :aria-label="t('settings.use_default')"
          :aria-controls="id"
          text
          severity="secondary"
          @click="restoreDefault"
        />
      </div>
      <Transition name="u-rise">
        <p v-if="error" :id="`${id}-error`" class="setting__error" role="alert">
          <i class="pi pi-exclamation-circle" aria-hidden="true" />
          {{ t(error, { min: field.min ?? '', max: field.max ?? '', maxLength: field.maxLength ?? '' }) }}
        </p>
      </Transition>
      <div v-if="field.input === 'image'" class="setting__image">
        <img
          v-if="modelValue && !imageFailed && !settingIssue(field, modelValue)"
          :src="modelValue"
          :alt="label"
          @error="imageFailed = true"
        />
        <input :id="`${id}-upload`" ref="fileInput" type="file" accept="image/*" hidden @change="upload" />
        <Button
          v-if="!disabled"
          type="button"
          :label="t('settings.upload_image')"
          icon="pi pi-upload"
          severity="secondary"
          outlined
          :loading="uploading"
          @click="fileInput?.click()"
        />
        <p v-if="imageFailed" role="alert" class="setting__error">{{ t('settings.error.image') }}</p>
        <p v-if="uploadError" role="alert" class="setting__error">{{ t('settings.error.upload') }}</p>
      </div>
      <UCallout v-if="field.restartRequired" tone="info">{{ t('settings.restart_required') }}</UCallout>
    </div>
  </div>
</template>

<script setup lang="ts">
import { settingIssue, type SettingsField } from 'unicore-api'

const props = defineProps<{
  field: SettingsField
  modelValue: string | null
  inputId?: string
  disabled?: boolean
  changed?: boolean
  error?: string
  technical?: boolean
}>()
const emit = defineEmits<{ 'update:modelValue': [value: string | null]; uploading: [value: boolean] }>()
const { $t: t, $uploadImage } = useNuxtApp()
const fileInput = ref<HTMLInputElement | null>(null)
const uploading = ref(false)
const uploadError = ref(false)
const imageFailed = ref(false)
let uploadRevision = 0
onBeforeUnmount(() => {
  uploadRevision++
  emit('uploading', false)
})
watch(
  () => props.modelValue,
  () => {
    imageFailed.value = false
    uploadRevision++
  },
)
function restoreDefault() {
  if (props.disabled || props.field.default === undefined) return
  emit('update:modelValue', String(props.field.default))
  document.getElementById(id.value)?.focus({ preventScroll: true })
}
async function upload(event: Event) {
  const input = event.target as HTMLInputElement
  const file = input.files?.[0]
  if (!file || props.disabled || uploading.value) return
  const revision = ++uploadRevision
  uploading.value = true
  emit('uploading', true)
  uploadError.value = false
  try {
    const url = await $uploadImage(file)
    if (revision === uploadRevision && !props.disabled) emit('update:modelValue', url)
  } catch {
    if (revision === uploadRevision) uploadError.value = true
  } finally {
    uploading.value = false
    emit('uploading', false)
    input.value = ''
  }
}
const uid = useId()
const id = computed(() => props.inputId || `${uid}-${props.field.key}`)
const label = computed(() => (props.field.label ? t(props.field.label) : props.field.key))
const canRestore = computed(() => !props.disabled && props.field.default !== undefined && props.modelValue !== String(props.field.default))
const describedBy = computed(
  () => [props.field.hint ? `${id.value}-hint` : '', props.error ? `${id.value}-error` : ''].filter(Boolean).join(' ') || undefined,
)
const options = computed(() => props.field.options?.map((option) => ({ ...option, label: t(option.label) })))
</script>

<style scoped>
.setting {
  display: grid;
  grid-template-columns: minmax(0, 1fr) 320px;
  gap: 8px 32px;
  align-items: start;
  padding: 18px 0;
  border-bottom: 1px solid var(--u-line);
}

.setting:last-child {
  border-bottom: 0;
}

.setting__label {
  display: flex;
  align-items: center;
  gap: 8px;
  font-weight: 600;
}

.setting__dot {
  flex: none;
  width: 8px;
  height: 8px;
  border-radius: 50%;
  background: var(--u-accent);
}

.setting__hint {
  max-width: 52ch;
  margin-top: 4px;
  color: var(--u-ink-2);
  font-size: var(--u-t-sm);
  line-height: 1.45;
}

.setting__key {
  display: block;
  margin-top: 6px;
  color: var(--u-ink-3);
  font-size: var(--u-t-xs);
  overflow-wrap: anywhere;
}

.setting__control {
  display: flex;
  flex-direction: column;
  gap: 8px;
  min-width: 0;
}

.setting__row {
  display: flex;
  align-items: center;
  gap: 8px;
}

.setting__row > :deep(.p-inputtext),
.setting__row > :deep(.p-select),
.setting__row > :deep(.p-textarea),
.setting__row > :deep(.p-inputgroup) {
  flex: 1;
  min-width: 0;
}

.setting__row :deep(.p-inputgroup .p-inputtext) {
  flex: 1;
  min-width: 0;
}

.setting.is-toggle .setting__control {
  align-items: flex-end;
}

.setting__error {
  display: flex;
  align-items: center;
  gap: 6px;
  color: var(--u-danger-text);
  font-size: var(--u-t-sm);
}

.setting__image {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 12px;
}

.setting__image img {
  width: 56px;
  height: 56px;
  object-fit: contain;
}

@media (max-width: 800px) {
  .setting {
    grid-template-columns: minmax(0, 1fr);
  }

  .setting.is-toggle {
    grid-template-columns: minmax(0, 1fr) auto;
    align-items: center;
  }

  .setting.is-toggle .setting__control {
    align-items: center;
  }
}
</style>
