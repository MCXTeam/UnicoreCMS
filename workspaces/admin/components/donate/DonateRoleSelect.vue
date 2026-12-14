<template>
  <UField :label="t('admin.donate_web_role')" :hint="t('admin.donate_web_role_hint')" field="web_role_id" v-slot="{ id, disabled }">
    <Select
      v-model="model"
      :inputId="id"
      :options="options"
      optionDisabled="locked"
      optionLabel="name"
      optionValue="id"
      :placeholder="t('admin.choose_role')"
      :disabled="disabled"
      appendTo="body"
      showClear
    />
  </UField>
</template>

<script setup lang="ts">
import type { DonateRole } from '~/types/donate'

const props = defineProps<{ roles: DonateRole[] }>()
const model = defineModel<string | null>({ default: null })

const { t } = useI18n()

const options = computed(() => props.roles.map((role) => ({ ...role, locked: role.grantable === false })))
</script>
