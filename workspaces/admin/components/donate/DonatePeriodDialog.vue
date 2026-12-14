<template>
  <VeeForm v-slot="{ meta }" as="div">
    <Dialog class="u-dialog-sm" v-model:visible="visible" modal :header="header">
      <div class="period-dialog">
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
          <UFormField
            v-model="form.expire"
            name="expire"
            :label="t('admin.period_seconds_hint')"
            rules="required|min:0"
            v-slot="{ id, value, update, blur }"
          >
            <InputNumber
              :inputId="id"
              :modelValue="value"
              :suffix="` ${t('admin.seconds_suffix')}`"
              @update:modelValue="update"
              @input="update($event.value)"
              @blur="blur()"
            />
          </UFormField>
          <UFormField
            v-model="form.multiplier"
            name="multiplier"
            :label="t('admin.price_multiplier')"
            rules="min:0"
            v-slot="{ id, value, update, blur }"
          >
            <InputNumber
              :inputId="id"
              :modelValue="value"
              mode="decimal"
              :minFractionDigits="2"
              prefix="x"
              @update:modelValue="update"
              @input="update($event.value)"
              @blur="blur()"
            />
          </UFormField>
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
import { DONATE_URLS, blankPeriod } from '~/constants/donate'
import { periodPayload } from '~/utils/donate'
import { pickKnown } from '~/utils/entity'
import type { DonatePeriod } from '~/types/donate'

const emit = defineEmits<{ saved: [] }>()

const { t } = useI18n()

const { form, visible, saving, updating, translations, open, save } = useDonateEditor<DonatePeriod>({
  url: DONATE_URLS.periods,
  translationEntity: 'period',
  blank: blankPeriod,
  hydrate: (source) => pickKnown(blankPeriod(), source),
  payload: periodPayload,
  messages: { created: 'admin.period_created', updated: 'admin.period_updated' },
  onSaved: () => emit('saved'),
  fetchDetail: false,
})
const header = useDialogHeader('admin.dialog_new_period', visible, () => ({
  id: form.value.id,
  editing: updating.value,
  name: form.value.name,
}))

defineExpose({ open })
</script>

<style scoped>
.period-dialog {
  display: flex;
  flex-direction: column;
  gap: 16px;
}
</style>
