<template>
  <VeeForm v-slot="{ meta }" as="div">
    <Dialog class="u-dialog-sm" v-model:visible="visible" modal :header="header">
      <div class="config-dialog">
        <UFormField
          v-model="draft.key"
          name="key"
          :label="t('admin.key')"
          :hint="t('admin.config_key_hint')"
          :rules="{ required: true, regex: CONFIG_KEY_PATTERN }"
          required
          v-slot="{ id, value, update, blur }"
        >
          <InputText
            :id="id"
            class="u-mono"
            :modelValue="value"
            :disabled="!creating"
            autocomplete="off"
            @update:modelValue="update"
            @blur="blur"
          />
        </UFormField>
        <UFormField v-model="draft.type" name="type" :label="t('admin.type')" rules="required" v-slot="{ id, value, update, invalid }">
          <Select
            :inputId="id"
            :modelValue="value"
            :options="CONFIG_VALUE_TYPES"
            optionLabel="name"
            optionValue="id"
            :disabled="Boolean(draft.important)"
            :invalid="invalid"
            @update:modelValue="update"
          />
        </UFormField>
        <UField :label="t('admin.value')" :hint="valueHint" v-slot="{ id }">
          <InputText :id="id" v-model="draft.value" autocomplete="off" />
        </UField>
      </div>
      <template #footer>
        <Button :disabled="saving" :label="t('common.cancel')" severity="secondary" text @click="visible = false" />
        <Button
          :loading="saving"
          :disabled="!meta.valid"
          :label="t('common.save')"
          icon="pi pi-check"
          @click="emit('save', { ...draft })"
        />
      </template>
    </Dialog>
  </VeeForm>
</template>

<script setup lang="ts">
import { Form as VeeForm } from 'vee-validate'
import { blankConfigEntry, CONFIG_KEY_PATTERN, CONFIG_VALUE_TYPES } from '~/constants/config'
import { configHint } from '~/constants/config-hints'
import type { ConfigEntry } from '~/types/system'

const props = defineProps<{ entry: ConfigEntry; creating: boolean; saving: boolean }>()
const emit = defineEmits<{ save: [entry: ConfigEntry] }>()
const visible = defineModel<boolean>('visible', { default: false })

const { t } = useI18n()
const draft = ref<ConfigEntry>(blankConfigEntry())
const header = useDialogHeader('admin.dialog_new_setting', visible, () => ({
  id: props.entry.key,
  editing: !props.creating,
  name: props.entry.key,
}))

const valueHint = computed(() => {
  const hint = configHint(draft.value.key).hint
  return hint ? t(hint) : undefined
})

watch(visible, (open) => {
  if (open) draft.value = { ...props.entry }
})
</script>

<style scoped>
.config-dialog {
  display: flex;
  flex-direction: column;
  gap: 16px;
}
</style>
