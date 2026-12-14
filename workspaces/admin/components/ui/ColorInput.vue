<template>
  <div class="u-color-input" :class="{ 'is-disabled': disabled }">
    <ColorPicker
      :modelValue="pickerValue"
      format="hex"
      appendTo="body"
      :disabled="disabled"
      class="u-color-input__swatch"
      :class="{ 'is-empty': !modelValue }"
      @update:modelValue="pick"
    />
    <InputText
      :id="inputId"
      :modelValue="modelValue ?? ''"
      :placeholder="placeholder"
      :disabled="disabled"
      :invalid="invalid"
      class="u-color-input__text"
      spellcheck="false"
      @update:modelValue="change"
    />
    <Transition name="u-fade">
      <Button
        v-if="modelValue && !disabled"
        type="button"
        icon="pi pi-times"
        text
        rounded
        severity="secondary"
        size="small"
        class="u-color-input__clear"
        :aria-label="t('admin.color_clear')"
        v-tooltip.top="t('admin.color_clear')"
        @click="emit('update:modelValue', null)"
      />
    </Transition>
  </div>
</template>

<script setup lang="ts">
const EMPTY_PICKER_COLOR = '9e9e9e'

const props = withDefaults(
  defineProps<{ modelValue?: string | null; inputId?: string; placeholder?: string; disabled?: boolean; invalid?: boolean }>(),
  {
    modelValue: null,
    inputId: undefined,
    placeholder: '',
  },
)

const emit = defineEmits<{ 'update:modelValue': [value: string | null] }>()

const { t } = useI18n()

const pickerValue = computed(() => (props.modelValue || EMPTY_PICKER_COLOR).replace('#', ''))

function pick(value: string | null | undefined) {
  emit('update:modelValue', value ? `#${String(value).replace('#', '')}` : null)
}

function change(value: string | undefined) {
  emit('update:modelValue', value || null)
}
</script>

<style scoped>
.u-color-input {
  position: relative;
  display: flex;
  align-items: center;
}

.u-color-input__swatch {
  position: absolute;
  left: 6px;
  z-index: 1;
}

.u-color-input__swatch :deep(.p-colorpicker-preview) {
  width: var(--u-h-xs);
  height: var(--u-h-xs);
  border: 1px solid var(--u-line-strong);
  border-radius: var(--u-r-inner);
  transition: box-shadow var(--u-dur) var(--u-ease);
}

.u-color-input__swatch.is-empty :deep(.p-colorpicker-preview) {
  background: repeating-conic-gradient(var(--u-panel-sunken) 0 25%, var(--u-panel) 0 50%) 50% / 8px 8px !important;
}

.u-color-input__text {
  flex: 1;
  min-width: 0;
  padding-left: 38px;
  padding-right: 36px;
  font-family: var(--u-mono);
  font-size: var(--u-t-sm);
}

.u-color-input__clear {
  position: absolute;
  right: 4px;
}
</style>
