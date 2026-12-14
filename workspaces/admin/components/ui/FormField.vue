<template>
  <UField
    :label="label"
    :hint="hint"
    :error="errorMessage"
    :required="required ?? isRequired"
    :disabled="disabled"
    :field="field"
    :perm="perm"
    :id="id"
  >
    <template v-if="$slots.label" #label><slot name="label" /></template>
    <template #label-end><slot name="label-end" /></template>
    <template #default="{ id: inputId, disabled: locked, invalid }">
      <slot :id="inputId" :value="value" :update="handleChange" :blur="blur" :disabled="locked" :invalid="invalid" />
    </template>
  </UField>
</template>

<script setup lang="ts" generic="T">
import { useField, type RuleExpression } from 'vee-validate'
import type { AccessRequirement } from '~/composables/useAccess'

const props = withDefaults(
  defineProps<{
    name: string
    rules?: string | Record<string, unknown>
    label?: string
    hint?: string
    required?: boolean
    disabled?: boolean
    field?: string
    perm?: AccessRequirement
    id?: string
    modelValue?: T
  }>(),
  {
    rules: undefined,
    label: undefined,
    hint: undefined,
    required: undefined,
    field: undefined,
    perm: undefined,
    id: undefined,
    modelValue: undefined,
  },
)

const isRequired = computed(() => typeof props.rules === 'string' && props.rules.split('|').includes('required'))

const rules = computed<RuleExpression<T>>(() => props.rules)

const { value, errorMessage, handleChange, handleBlur } = useField<T>(() => props.name, rules, {
  label: () => props.label || props.name,
  syncVModel: true,
})

const blur = () => handleBlur()
</script>
