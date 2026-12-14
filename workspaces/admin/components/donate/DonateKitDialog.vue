<template>
  <VeeForm v-slot="{ meta }" as="div">
    <Dialog class="u-dialog-md" v-model:visible="visible" modal :header="header">
      <div class="kit-dialog">
        <LocaleEditorBar
          v-model="translations.locale"
          :locales="translations.locales"
          :status="translations.status"
          :isDefault="translations.isDefault"
          @copy="translations.copyFromDefault()"
        />
        <template v-if="translations.isDefault">
          <UFormField v-model="form.name" name="name" :label="t('admin.name')" rules="required" v-slot="{ id, value, update, blur }">
            <InputText :id="id" :modelValue="value" autofocus @update:modelValue="update" @blur="blur()" />
          </UFormField>
          <UField :label="t('admin.description')">
            <RichEditor v-model="form.description" height="200px" />
          </UField>
        </template>
        <ContentTranslationFields v-else :translations="translations" />
      </div>
      <template #footer>
        <Button :disabled="saving" :label="t('common.cancel')" severity="secondary" text @click="visible = false" />
        <Button :loading="saving" :disabled="!meta.valid" :label="t('common.save')" icon="pi pi-check" @click="save" />
      </template>
    </Dialog>
  </VeeForm>
</template>

<script setup lang="ts">
import { Form as VeeForm } from 'vee-validate'
import { DONATE_URLS, blankKit } from '~/constants/donate'
import { donateKitPayload } from '~/utils/donate'
import { pickKnown } from '~/utils/entity'
import type { DonateKit } from '~/types/donate'

const emit = defineEmits<{ saved: [] }>()

const { t } = useI18n()

const { form, visible, saving, updating, translations, open, save } = useDonateEditor<DonateKit>({
  url: DONATE_URLS.kits,
  translationEntity: 'group_kit',
  blank: blankKit,
  hydrate: (source) => pickKnown(blankKit(), source),
  payload: donateKitPayload,
  messages: { created: 'admin.kit_created', updated: 'admin.kit_updated' },
  onSaved: () => emit('saved'),
  fetchDetail: false,
})
const header = useDialogHeader('admin.dialog_new_kit', visible, () => ({
  id: form.value.id,
  editing: updating.value,
  name: form.value.name,
}))

defineExpose({ open })
</script>

<style scoped>
.kit-dialog {
  display: flex;
  flex-direction: column;
  gap: 16px;
}
</style>
