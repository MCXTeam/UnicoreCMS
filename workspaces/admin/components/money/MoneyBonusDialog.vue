<template>
  <VeeForm v-slot="{ meta }" as="div">
    <Dialog class="u-dialog-sm" v-model:visible="visible" modal :closable="false" :header="header">
      <div class="bonus-dialog">
        <UFormField
          v-model="draft.amount"
          name="amount"
          :label="t('admin.payment_amount_hint')"
          rules="required|min_value:0"
          v-slot="{ id, value, update, blur }"
        >
          <InputNumber
            :inputId="id"
            :modelValue="value"
            mode="decimal"
            :minFractionDigits="realDecimals"
            :maxFractionDigits="realDecimals"
            @update:modelValue="update"
            @input="update($event.value)"
            @blur="blur()"
          />
        </UFormField>
        <UFormField
          v-model="draft.bonus"
          name="bonus"
          :label="t('admin.payment_bonus')"
          rules="required|min_value:0"
          v-slot="{ id, value, update, blur }"
        >
          <InputNumber
            :inputId="id"
            :modelValue="value"
            suffix="%"
            @update:modelValue="update"
            @input="update($event.value)"
            @blur="blur()"
          />
        </UFormField>
      </div>
      <template #footer>
        <Button :disabled="saving" :label="t('common.cancel')" icon="pi pi-times" severity="secondary" text @click="visible = false" />
        <Button :loading="saving" :disabled="!meta.valid" :label="t('common.save')" icon="pi pi-check" @click="emit('save', draft)" />
      </template>
    </Dialog>
  </VeeForm>
</template>

<script setup lang="ts">
import { Form as VeeForm } from 'vee-validate'
import type { PaymentBonusDraft, PaymentBonusRow } from '~/types/money'

const props = defineProps<{ bonus: PaymentBonusRow | null; saving: boolean }>()
const emit = defineEmits<{ save: [draft: PaymentBonusDraft] }>()
const visible = defineModel<boolean>('visible', { default: false })

const { t } = useI18n()
const realDecimals = useRuntimeConfig().public.realDecimals

const draftOf = (bonus: PaymentBonusRow | null): PaymentBonusDraft => ({
  id: bonus?.id ?? null,
  amount: bonus?.amount ?? null,
  bonus: bonus?.bonus ?? null,
})

const draft = ref<PaymentBonusDraft>(draftOf(props.bonus))
const header = useDialogHeader('admin.dialog_new_reward', visible, () => ({ editing: props.bonus !== null }))

watch(visible, (open) => {
  if (open) draft.value = draftOf(props.bonus)
})
</script>

<style scoped>
.bonus-dialog {
  display: flex;
  flex-direction: column;
  gap: 16px;
}
</style>
