<template>
  <VeeForm v-slot="{ meta, resetForm }" as="div">
    <Dialog class="u-dialog-md" v-model:visible="visible" modal :header="t('licensing.activate')" @show="resetForm()" @hide="secret = ''">
      <form class="licenses-activate" @submit.prevent="submit">
        <UCallout tone="info">{{ t('licensing.one_installation') }}</UCallout>
        <Transition name="u-rise">
          <UCallout v-if="error" tone="danger">{{ error }}</UCallout>
        </Transition>
        <UField :label="t('licensing.activation_type')" v-slot="{ id }">
          <Select v-model="mode" :inputId="id" :options="modeOptions" optionLabel="label" optionValue="value" />
        </UField>
        <UField :label="t('licensing.kind')" v-slot="{ id }">
          <Select v-model="form.kind" :inputId="id" :options="kindOptions" optionLabel="label" optionValue="value" />
        </UField>
        <UFormField v-model="form.id" name="id" rules="required" :label="t('licensing.extension_id')" v-slot="{ id, value, update, blur }">
          <InputText :id="id" :modelValue="value" autocomplete="off" :autofocus="!item" @update:modelValue="update" @blur="blur" />
        </UFormField>
        <UFormField
          v-model="form.productId"
          name="productId"
          rules="required"
          :label="t('licensing.product_id')"
          v-slot="{ id, value, update, blur }"
        >
          <InputText :id="id" :modelValue="value" autocomplete="off" @update:modelValue="update" @blur="blur" />
        </UFormField>
        <UFormField
          v-model="form.releaseId"
          name="releaseId"
          rules="required"
          :label="t('licensing.release')"
          v-slot="{ id, value, update, blur }"
        >
          <InputText :id="id" :modelValue="value" autocomplete="off" @update:modelValue="update" @blur="blur" />
        </UFormField>
        <UFormField
          v-model="secret"
          name="secret"
          rules="required"
          :label="t(mode === 'transfer' ? 'licensing.transfer_code' : 'licensing.key')"
          v-slot="{ id, value, update, blur }"
        >
          <Password
            :inputId="id"
            :modelValue="value"
            :feedback="false"
            toggleMask
            fluid
            :inputProps="{ autocomplete: 'off', autofocus: Boolean(item) }"
            @update:modelValue="update"
            @blur="blur"
          />
        </UFormField>
        <button type="submit" class="u-sr-only" tabindex="-1" :disabled="!meta.valid || pending" />
      </form>
      <template #footer>
        <Button :disabled="pending" :label="t('common.cancel')" severity="secondary" text @click="visible = false" />
        <Button :loading="pending" :disabled="!meta.valid" :label="t('licensing.activate')" icon="pi pi-key" @click="submit" />
      </template>
    </Dialog>
  </VeeForm>
</template>

<script setup lang="ts">
import { Form as VeeForm } from 'vee-validate'
import { ACTIVATION_MODES, LICENSE_KINDS } from '~/constants/licenses'
import type { ActivationMode, ActivationPayload, LicenseEntry } from '~/types/licenses'
import { activationBody } from '~/utils/licenses'

const props = defineProps<{ item: LicenseEntry | null; pending: boolean; error: string }>()
const emit = defineEmits<{ submit: [body: ActivationPayload] }>()
const visible = defineModel<boolean>('visible', { default: false })

const { t } = useI18n()

const mode = ref<ActivationMode>('license')
const secret = ref('')
const form = reactive({ kind: 'module' as LicenseEntry['kind'], id: '', productId: '', releaseId: '' })

const modeOptions = computed(() =>
  ACTIVATION_MODES.map((value) => ({ value, label: t(value === 'transfer' ? 'licensing.transfer_code' : 'licensing.key') })),
)
const kindOptions = computed(() => LICENSE_KINDS.map((value) => ({ value, label: t(`licensing.kind_${value}`) })))

watch(visible, (open) => {
  if (!open) return
  mode.value = 'license'
  secret.value = ''
  Object.assign(form, {
    kind: props.item?.kind || 'module',
    id: props.item?.id || '',
    productId: props.item?.productId || '',
    releaseId: props.item?.releaseId || '',
  })
})

function submit() {
  if (props.pending || !form.id || !form.productId || !form.releaseId || !secret.value) return
  emit('submit', activationBody({ ...form }, mode.value, secret.value))
}
</script>

<style scoped>
.licenses-activate {
  display: flex;
  flex-direction: column;
  gap: 16px;
}
</style>
