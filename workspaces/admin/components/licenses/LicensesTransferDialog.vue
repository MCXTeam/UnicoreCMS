<template>
  <VeeForm v-slot="{ meta, resetForm }" as="div">
    <Dialog class="u-dialog-md" v-model:visible="visible" modal :header="t('licensing.transfer')" @show="resetForm()">
      <div class="licenses-transfer">
        <p class="licenses-transfer__name u-mono">{{ item?.id }}</p>
        <UCallout tone="warn">{{ t('licensing.transfer_hint') }}</UCallout>
        <Transition name="u-rise">
          <UCallout v-if="error" tone="danger">{{ error }}</UCallout>
        </Transition>
        <UFormField
          v-if="!result"
          v-model="targetOrigin"
          name="targetOrigin"
          rules="required"
          :label="t('licensing.target_origin')"
          v-slot="{ id, value, update, blur }"
        >
          <InputText
            :id="id"
            :modelValue="value"
            placeholder="https://"
            autocomplete="off"
            autofocus
            @update:modelValue="update"
            @blur="blur"
          />
        </UFormField>
        <template v-else>
          <p class="licenses-transfer__text">{{ t('licensing.transfer_ready', { date: dateTime(result.readyAt) }) }}</p>
          <UField :label="t('licensing.transfer_code')" :hint="t('licensing.secret_once')" v-slot="{ id }">
            <Password :inputId="id" :modelValue="result.transferCode" readonly :feedback="false" toggleMask fluid />
          </UField>
        </template>
      </div>
      <template #footer>
        <Button :disabled="pending" :label="t('common.close')" severity="secondary" text @click="visible = false" />
        <Button
          v-if="!result"
          :loading="pending"
          :disabled="!meta.valid"
          :label="t('licensing.create_transfer')"
          @click="emit('submit', targetOrigin)"
        />
      </template>
    </Dialog>
  </VeeForm>
</template>

<script setup lang="ts">
import { Form as VeeForm } from 'vee-validate'
import type { LicenseEntry, TransferResult } from '~/types/licenses'

defineProps<{ item: LicenseEntry | null; pending: boolean; error: string; result: TransferResult | null }>()
const emit = defineEmits<{ submit: [targetOrigin: string] }>()
const visible = defineModel<boolean>('visible', { default: false })

const { t } = useI18n()
const { dateTime } = useFormat()

const targetOrigin = ref('')

watch(visible, (open) => {
  if (open) targetOrigin.value = ''
})
</script>

<style scoped>
.licenses-transfer {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.licenses-transfer__name {
  font-weight: 600;
}

.licenses-transfer__text {
  font-size: var(--u-t-sm);
}
</style>
