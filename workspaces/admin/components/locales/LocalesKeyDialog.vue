<template>
  <VeeForm v-slot="{ meta }" as="div">
    <Dialog class="u-dialog-sm" v-model:visible="visible" modal :header="t('admin.new_key')">
      <div class="locales-key">
        <UFormField
          v-model="draft.key"
          name="key"
          :label="t('admin.key')"
          :rules="{ required: true, regex: LOCALE_KEY_PATTERN }"
          :hint="t('admin.key_hint')"
          required
          v-slot="{ id, value, update, blur }"
        >
          <InputText
            :id="id"
            :modelValue="value"
            class="u-mono"
            placeholder="header.servers"
            autocomplete="off"
            @update:modelValue="update"
            @blur="blur"
          />
        </UFormField>
        <UField :label="t('admin.value')" v-slot="{ id }">
          <Textarea :id="id" v-model="draft.value" autoResize rows="2" />
        </UField>
      </div>
      <template #footer>
        <Button :label="t('common.cancel')" severity="secondary" text @click="visible = false" />
        <Button :loading="saving" :disabled="!meta.valid" :label="t('admin.add')" icon="pi pi-check" @click="submit" />
      </template>
    </Dialog>
  </VeeForm>
</template>

<script setup lang="ts">
import { Form as VeeForm } from 'vee-validate'
import { LOCALE_KEY_PATTERN } from '~/constants/content'

const props = defineProps<{ saving: boolean; add: (key: string, value: string | null) => Promise<boolean> }>()
const visible = defineModel<boolean>('visible', { default: false })

const { t } = useI18n()

const blankDraft = () => ({ key: '', value: null as string | null })
const draft = ref(blankDraft())

watch(visible, (open) => {
  if (open) draft.value = blankDraft()
})

async function submit() {
  if (await props.add(draft.value.key, draft.value.value)) visible.value = false
}
</script>

<style scoped>
.locales-key {
  display: flex;
  flex-direction: column;
  gap: 16px;
}
</style>
