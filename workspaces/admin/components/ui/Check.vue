<template>
  <div class="u-check">
    <ToggleSwitch v-if="toggle" v-model="model" :inputId="resolvedId" :disabled="disabled" />
    <Checkbox
      v-else
      v-model="model"
      :inputId="resolvedId"
      binary
      :disabled="disabled"
      :pt="autofocus ? { input: { autofocus: true } } : undefined"
    />
    <label :for="resolvedId" class="u-check__label"
      ><slot>{{ label }}</slot></label
    >
    <i v-if="hint" v-tooltip.top="hint" class="pi pi-question-circle u-check__help" role="img" tabindex="0" :aria-label="hint" />
  </div>
</template>

<script setup lang="ts">
const props = withDefaults(
  defineProps<{ label?: string; hint?: string; inputId?: string; disabled?: boolean; autofocus?: boolean; toggle?: boolean }>(),
  {
    label: undefined,
    hint: undefined,
    inputId: undefined,
    disabled: false,
    autofocus: false,
    toggle: false,
  },
)

const model = defineModel<boolean>({ default: false })

const fallbackId = useId()
const resolvedId = computed(() => props.inputId || fallbackId)
</script>

<style scoped>
.u-check {
  display: flex;
  align-items: center;
  gap: 10px;
}

.u-check__label {
  min-width: 0;
}

.u-check__help {
  color: var(--u-ink-3);
  font-size: 14px;
  border-radius: var(--u-r-tag);
  cursor: help;
}
</style>
