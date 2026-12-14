<template>
  <UPanel as="form" :title="draft.name" novalidate @submit.prevent="submit">
    <template #actions>
      <Button
        as="a"
        :href="draft.docs"
        target="_blank"
        rel="noopener noreferrer"
        text
        size="small"
        :label="t('admin.payment_documentation')"
        icon="pi pi-external-link"
        iconPos="right"
      />
    </template>
    <div class="provider-form">
      <UField :perm="PAYMENT_SETTINGS_PERMISSION" v-slot="{ id, disabled }">
        <div class="provider-form__check">
          <Checkbox
            :modelValue="draft.enabled"
            :inputId="id"
            binary
            :disabled="disabled"
            @update:modelValue="draft = { ...draft, enabled: $event }"
          />
          <label :for="id">{{ t('admin.payment_enable') }}</label>
        </div>
      </UField>
      <UCallout v-if="hintKey" tone="info">{{ t(hintKey) }}</UCallout>
      <div class="provider-form__grid">
        <UField
          v-for="field in fields"
          :key="field.key"
          :label="t(`admin.payment_field_${field.key}`)"
          :required="field.required && draft.enabled"
          :hint="field.secret && draft.configured[field.key] ? t('admin.payment_secret_hint') : undefined"
          :error="submitted && missing.includes(field.key) ? t('settings.error.required') : null"
          :perm="PAYMENT_SETTINGS_PERMISSION"
          v-slot="{ id, disabled }"
        >
          <Password
            v-if="field.secret"
            :modelValue="draft.values[field.key]"
            :inputId="id"
            :feedback="false"
            toggleMask
            fluid
            :inputProps="{ autocomplete: 'new-password' }"
            :disabled="disabled"
            :placeholder="draft.configured[field.key] ? t('admin.payment_secret_saved') : ''"
            @update:modelValue="setValue(field.key, $event)"
          />
          <Select
            v-else-if="field.options"
            :modelValue="draft.values[field.key]"
            :inputId="id"
            :options="optionsOf(field)"
            optionLabel="label"
            optionValue="value"
            :disabled="disabled"
            @update:modelValue="setValue(field.key, $event)"
          />
          <InputText
            v-else
            :modelValue="draft.values[field.key]"
            :id="id"
            :disabled="disabled"
            :maxlength="field.key === 'currency' ? CURRENCY_CODE_LENGTH : PROVIDER_VALUE_MAX_LENGTH"
            @update:modelValue="setValue(field.key, $event ?? '')"
          />
        </UField>
      </div>
      <UField :label="t('admin.payment_callback')" :hint="t('admin.payment_callback_hint')" v-slot="{ id }">
        <Textarea
          :id="id"
          :modelValue="callback"
          readonly
          rows="1"
          autoResize
          class="u-mono"
          @focus="($event.target as HTMLTextAreaElement).select()"
        />
      </UField>
    </div>
    <template v-if="canUpdate" #footer>
      <Button type="submit" :label="t('common.save')" icon="pi pi-check" :loading="saving" />
    </template>
  </UPanel>
</template>

<script setup lang="ts">
import { useAccess } from '~/composables/useAccess'
import { CURRENCY_CODE_LENGTH, PAYMENT_SETTINGS_PERMISSION, PROVIDER_HINTS, PROVIDER_VALUE_MAX_LENGTH } from '~/constants/money'
import type { GatewayField, GatewayProvider } from '~/types/money'

defineProps<{ saving: boolean }>()
const emit = defineEmits<{ save: [] }>()
const draft = defineModel<GatewayProvider>('draft', { required: true })

const { t } = useI18n()
const { canUpdate } = useAccess({ canUpdate: PAYMENT_SETTINGS_PERMISSION })
const apiBase = useRuntimeConfig().public.apiBaseurl

const fields = computed(() => visibleProviderFields(draft.value))
const hintKey = computed(() => PROVIDER_HINTS[draft.value.id]?.(draft.value.values))
const callback = computed(() => callbackUrl(String(apiBase), draft.value.id))

const optionLabel = (value: string) => (isTranslatableOption(value) ? t(`admin.payment_option_${value}`) : value)

const optionsOf = (field: GatewayField) => (field.options ?? []).map((value) => ({ value, label: optionLabel(value) }))

const submitted = ref(false)
const missing = computed(() => missingProviderFields(draft.value))

watch(
  () => draft.value.id,
  () => (submitted.value = false),
)

function submit() {
  submitted.value = true
  if (!missing.value.length) emit('save')
}

function setValue(key: string, value: string) {
  draft.value = withProviderValue(draft.value, key, value)
}
</script>

<style scoped>
.provider-form {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.provider-form__check {
  display: flex;
  align-items: center;
  gap: 10px;
}

.provider-form__grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 16px;
}

@media (max-width: 640px) {
  .provider-form__grid {
    grid-template-columns: minmax(0, 1fr);
  }
}
</style>
