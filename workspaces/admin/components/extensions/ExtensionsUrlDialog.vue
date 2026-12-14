<template>
  <VeeForm v-slot="{ meta, resetForm }" as="div">
    <Dialog class="u-dialog-sm" v-model:visible="visible" modal :header="t('admin.catalog_by_url_title')" @show="resetForm()">
      <div class="extensions-url">
        <p class="extensions-url__hint u-muted">{{ t('admin.catalog_by_url_hint') }}</p>
        <UFormField v-model="url" name="url" :label="t('admin.catalog_url')" rules="required" v-slot="{ id, value, update, blur }">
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
        <UField :label="t('admin.catalog_token')" :hint="t('admin.catalog_token_once_hint')" v-slot="{ id }">
          <Password v-model="token" :inputId="id" :feedback="false" toggleMask fluid :inputProps="{ autocomplete: 'off' }" />
        </UField>
      </div>
      <template #footer>
        <Button :disabled="loading" :label="t('common.cancel')" severity="secondary" text @click="visible = false" />
        <Button
          :loading="loading"
          :disabled="!meta.valid"
          :label="t('admin.extension_install_button')"
          icon="pi pi-check"
          @click="emit('submit', url, token)"
        />
      </template>
    </Dialog>
  </VeeForm>
</template>

<script setup lang="ts">
import { Form as VeeForm } from 'vee-validate'

defineProps<{ loading: boolean }>()
const emit = defineEmits<{ submit: [url: string, token: string] }>()
const visible = defineModel<boolean>('visible', { default: false })

const { t } = useI18n()

const url = ref('')
const token = ref('')

watch(visible, (open) => {
  if (!open) return
  url.value = ''
  token.value = ''
})
</script>

<style scoped>
.extensions-url {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.extensions-url__hint {
  font-size: var(--u-t-sm);
  line-height: 1.5;
}
</style>
