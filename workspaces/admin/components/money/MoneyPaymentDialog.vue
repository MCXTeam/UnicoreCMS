<template>
  <VeeForm v-slot="{ meta }" as="div">
    <Dialog class="u-dialog-sm" v-model:visible="visible" modal :closable="false" :header="t('admin.payments_dialog')">
      <div class="payment-dialog">
        <UFormField v-model="draft.user" name="user" :label="t('admin.player')" rules="required" v-slot="{ id, value, update, blur }">
          <AutoComplete
            :modelValue="value"
            :inputId="id"
            :suggestions="players"
            optionLabel="username"
            forceSelection
            dropdown
            @complete="searchPlayers"
            @update:modelValue="update"
            @blur="blur"
          />
        </UFormField>
        <UFormField
          v-model="draft.amount"
          name="amount"
          :label="t('admin.amount')"
          :rules="`required|min_value:${MANUAL_PAYMENT_AMOUNT_MIN}`"
          v-slot="{ id, value, update, blur }"
        >
          <InputNumber
            :inputId="id"
            :modelValue="value"
            mode="decimal"
            :min="0"
            :minFractionDigits="realDecimals"
            :maxFractionDigits="realDecimals"
            @update:modelValue="update"
            @input="update($event.value)"
            @blur="blur()"
          />
        </UFormField>
        <UField :label="t('admin.payments_method')" v-slot="{ id }">
          <Select
            v-model="draft.method"
            :inputId="id"
            :options="methodOptions"
            optionLabel="label"
            optionValue="value"
            :placeholder="t('admin.payments_method_manual')"
            showClear
          />
        </UField>
        <UCheck v-model="draft.paid" :label="t('admin.payments_paid')" :hint="t('admin.payments_paid_hint')" />
      </div>
      <template #footer>
        <Button :disabled="saving" :label="t('common.cancel')" icon="pi pi-times" severity="secondary" text @click="visible = false" />
        <Button :loading="saving" :disabled="!meta.valid" :label="t('common.save')" icon="pi pi-check" @click="save" />
      </template>
    </Dialog>
  </VeeForm>
</template>

<script setup lang="ts">
import { Form as VeeForm } from 'vee-validate'
import type { AutoCompleteCompleteEvent } from 'primevue/autocomplete'
import { MANUAL_PAYMENT_AMOUNT_MIN } from '~/constants/money'
import type { PaymentDraft, PaymentPlayer } from '~/types/money'

const props = defineProps<{ methods: string[] }>()
const emit = defineEmits<{ created: [] }>()
const visible = defineModel<boolean>('visible', { default: false })

const { t } = useI18n()
const { $api } = useNuxtApp()
const notify = useNotify()
const realDecimals = useRuntimeConfig().public.realDecimals

const draft = ref<PaymentDraft>(blankPaymentDraft())
const players = ref<PaymentPlayer[]>([])
const saving = ref(false)

const methodOptions = computed(() =>
  props.methods.map((value) => ({ value, label: paymentMethodLabel(value, t('admin.payments_method_manual')) })),
)

watch(visible, (open) => {
  if (!open) return
  draft.value = blankPaymentDraft()
  players.value = []
})

async function searchPlayers(event: AutoCompleteCompleteEvent) {
  try {
    players.value = await $api
      .get<PaymentPlayer[]>('/admin/payments/players', { params: { search: event.query.trim() } })
      .then((response) => response.data)
  } catch (error) {
    notify.error(error)
  }
}

async function save() {
  saving.value = true

  try {
    await $api.post('/admin/payments', manualPaymentPayload(draft.value))
    notify.success(t('admin.payments_created'))
    visible.value = false
    emit('created')
  } catch (error) {
    notify.error(error, 'admin.invalid_data')
  } finally {
    saving.value = false
  }
}
</script>

<style scoped>
.payment-dialog {
  display: flex;
  flex-direction: column;
  gap: 16px;
}
</style>
