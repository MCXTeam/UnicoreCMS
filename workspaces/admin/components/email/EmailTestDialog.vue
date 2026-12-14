<template>
  <VeeForm v-slot="{ meta }" as="div">
    <Dialog class="u-dialog-sm" v-model:visible="visible" modal :header="t('admin.email_test_dialog')">
      <UFormField v-model="address" name="email" label="Email" rules="required|email" v-slot="{ id, value, update, blur }">
        <InputText :id="id" :modelValue="value" type="email" autocomplete="email" @update:modelValue="update" @blur="blur" />
      </UFormField>
      <template #footer>
        <Button :disabled="saving" :label="t('common.cancel')" severity="secondary" text @click="visible = false" />
        <Button :loading="saving" :disabled="!meta.valid" :label="t('admin.send')" icon="pi pi-send" @click="send" />
      </template>
    </Dialog>
  </VeeForm>
</template>

<script setup lang="ts">
import { Form as VeeForm } from 'vee-validate'

const visible = defineModel<boolean>('visible', { default: false })

const { t } = useI18n()
const { $api } = useNuxtApp()
const { saving, run } = useSaveAction()

const address = ref('')

watch(visible, (open) => {
  if (open) address.value = ''
})

async function send() {
  const done = await run(() => $api.post('/admin/email/test', { email: address.value }), {
    success: 'admin.email_sent',
    failure: 'admin.email_send_failed',
  })
  if (done) visible.value = false
}
</script>
