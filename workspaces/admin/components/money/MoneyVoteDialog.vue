<template>
  <VeeForm v-slot="{ meta }" as="div">
    <Dialog class="u-dialog-sm" v-model:visible="visible" modal :closable="false" :header="header">
      <div class="vote-dialog">
        <UFormField
          v-model="draft.place"
          name="place"
          :label="t('admin.place')"
          rules="required|min_value:0"
          v-slot="{ id, value, update, blur }"
        >
          <InputNumber
            :inputId="id"
            :modelValue="value"
            :useGrouping="false"
            @update:modelValue="update"
            @input="update($event.value)"
            @blur="blur()"
          />
        </UFormField>
        <UFormField
          v-model="draft.bonus"
          name="bonus"
          :label="t('admin.vote_bonus_amount')"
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
import type { VoteGiftDraft, VoteGiftRow } from '~/types/money'

const props = defineProps<{ gift: VoteGiftRow | null; saving: boolean }>()
const emit = defineEmits<{ save: [draft: VoteGiftDraft] }>()
const visible = defineModel<boolean>('visible', { default: false })

const { t } = useI18n()
const realDecimals = useRuntimeConfig().public.realDecimals

const draftOf = (gift: VoteGiftRow | null): VoteGiftDraft => ({
  id: gift?.id ?? null,
  place: gift?.place ?? null,
  bonus: gift?.bonus ?? null,
})

const draft = ref<VoteGiftDraft>(draftOf(props.gift))
const header = useDialogHeader('admin.dialog_new_reward', visible, () => ({ editing: props.gift !== null }))

watch(visible, (open) => {
  if (open) draft.value = draftOf(props.gift)
})
</script>

<style scoped>
.vote-dialog {
  display: flex;
  flex-direction: column;
  gap: 16px;
}
</style>
