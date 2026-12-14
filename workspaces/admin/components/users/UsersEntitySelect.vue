<template>
  <Select
    v-model="model"
    :options="options"
    optionLabel="name"
    :inputId="inputId"
    :disabled="disabled"
    :invalid="invalid"
    :placeholder="placeholder"
    :autofocus="autofocus"
  >
    <template #option="{ option }">
      <UsersEntityLabel :entity="option" :withIcon="withIcon" :withId="withId" />
    </template>
  </Select>
</template>

<script setup lang="ts" generic="T extends SelectableEntity">
import type { SelectableEntity } from '~/types/users'

withDefaults(
  defineProps<{
    options: T[]
    inputId?: string
    disabled?: boolean
    invalid?: boolean
    placeholder?: string
    autofocus?: boolean
    withIcon?: boolean
    withId?: boolean
  }>(),
  { inputId: undefined, placeholder: undefined, withIcon: true, withId: true },
)

const model = defineModel<T | null>({ default: null })
</script>
