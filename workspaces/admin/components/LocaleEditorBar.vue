<template>
  <div v-if="locales.length > 1" class="locale-bar">
    <div class="locale-bar__row">
      <SelectButton
        :modelValue="modelValue"
        :options="locales"
        optionLabel="name"
        optionValue="code"
        :allowEmpty="false"
        class="locale-bar__tabs"
        @update:modelValue="emit('update:modelValue', $event || modelValue)"
      >
        <template #option="{ option }">
          <i class="locale-bar__state" :class="[STATUS_TONE_ICON[toneOf(option.code)], `is-${toneOf(option.code)}`]" aria-hidden="true" />
          {{ option.name }}
        </template>
      </SelectButton>
      <Button v-if="!isDefault" text size="small" icon="pi pi-clone" :label="t('admin.copy_from_default')" @click="emit('copy')" />
    </div>
    <Transition name="u-rise">
      <p v-if="!isDefault" class="locale-bar__hint">
        <i class="pi pi-info-circle" aria-hidden="true" />
        {{ t('admin.translation_mode_hint') }}
      </p>
    </Transition>
  </div>
</template>

<script setup lang="ts">
import { STATUS_TONE_ICON } from '~/constants/status/tone'
import type { StatusTone } from '~/types/ui'

interface LocaleOption {
  code: string
  name: string
}

const props = withDefaults(
  defineProps<{ modelValue?: string; locales?: LocaleOption[]; status?: Record<string, number>; isDefault?: boolean }>(),
  {
    modelValue: '',
    locales: () => [],
    status: () => ({}),
    isDefault: true,
  },
)

const emit = defineEmits<{ 'update:modelValue': [value: string]; copy: [] }>()

const { t } = useI18n()

function toneOf(code: string): StatusTone {
  const value = props.status[code] ?? 0
  if (value >= 1) return 'done'
  if (value > 0) return 'wait'
  return 'off'
}
</script>

<style scoped>
.locale-bar {
  display: flex;
  flex-direction: column;
  gap: 6px;
  margin-bottom: 16px;
}

.locale-bar__row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 8px;
}

.locale-bar__tabs :deep(.p-togglebutton-content) {
  display: flex;
  align-items: center;
  gap: 8px;
}

.locale-bar__state {
  font-size: 12px;
  color: var(--u-neutral);
}

.locale-bar__state.is-done {
  color: var(--u-ok);
}

.locale-bar__state.is-wait {
  color: var(--u-warn);
}

.locale-bar__hint {
  display: flex;
  align-items: center;
  gap: 6px;
  font-size: var(--u-t-xs);
  color: var(--u-ink-2);
}
</style>
