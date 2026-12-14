<template>
  <VeeForm v-slot="{ meta }" as="div">
    <SectionedDialog
      v-model:visible="visible"
      v-model="section"
      :sections="sections"
      :header="t('admin.webhook_dialog')"
      size="md"
      closable
    >
      <template #main>
        <UFormField v-model="draft.name" name="name" :label="t('admin.name')" rules="required" v-slot="{ id, value, update, blur }">
          <InputText :id="id" :modelValue="value" autocomplete="off" @update:modelValue="update" @blur="blur" />
        </UFormField>
        <UFormField v-model="draft.type" name="type" :label="t('admin.event')" rules="required" v-slot="{ id, value, update, invalid }">
          <Select
            :inputId="id"
            :modelValue="value"
            :options="typeOptions"
            optionLabel="label"
            optionValue="id"
            :invalid="invalid"
            appendTo="body"
            @update:modelValue="update"
          >
            <template #option="{ option }">
              <div class="webhook-dialog__option">
                <span>{{ option.label }}</span>
                <span class="u-muted">{{ option.description }}</span>
              </div>
            </template>
          </Select>
        </UFormField>
        <UFormField
          v-if="draft.type"
          v-model="draft.request"
          name="request"
          :label="t('admin.format')"
          rules="required"
          v-slot="{ id, value, update, invalid }"
        >
          <Select :inputId="id" :modelValue="value" :options="formats" :invalid="invalid" appendTo="body" @update:modelValue="update" />
        </UFormField>
        <UFormField
          v-if="needsUrl"
          v-model="draft.url"
          name="url"
          label="URL"
          :hint="isDiscord ? t('admin.webhook_url_discord') : t('admin.webhook_url_json')"
          rules="required|url"
          v-slot="{ id, value, update, blur, invalid }"
        >
          <Password
            :inputId="id"
            :modelValue="value"
            :feedback="false"
            toggleMask
            fluid
            :inputProps="{ autocomplete: 'off' }"
            :invalid="invalid"
            :placeholder="WEBHOOK_URL_PLACEHOLDERS[draft.request ?? ''] ?? WEBHOOK_URL_PLACEHOLDER_DEFAULT"
            @update:modelValue="update"
            @blur="blur"
          />
        </UFormField>
        <UFormField
          v-if="needsTarget || isDiscord"
          v-model="draft.target"
          name="target"
          :label="isDiscord ? t('admin.webhook_target_discord') : t('admin.webhook_target')"
          :hint="targetHint"
          :rules="needsTarget ? 'required' : ''"
          v-slot="{ id, value, update, blur, invalid }"
        >
          <InputText
            :id="id"
            :modelValue="value"
            :invalid="invalid"
            autocomplete="off"
            :placeholder="WEBHOOK_TARGET_PLACEHOLDERS[draft.request ?? ''] ?? WEBHOOK_TARGET_PLACEHOLDER_DEFAULT"
            @update:modelValue="update"
            @blur="blur"
          />
        </UFormField>
      </template>

      <template #publish>
        <UField :hint="t('admin.webhook_auto_publish_hint')" v-slot="{ id }">
          <div class="webhook-dialog__check">
            <Checkbox v-model="draft.auto_publish" :inputId="id" binary />
            <label :for="id">{{ t('admin.webhook_auto_publish') }}</label>
          </div>
        </UField>
        <UField :hint="t('admin.webhook_update_on_edit_hint')" v-slot="{ id }">
          <div class="webhook-dialog__check">
            <Checkbox v-model="draft.update_on_edit" :inputId="id" binary />
            <label :for="id">{{ t('admin.webhook_update_on_edit') }}</label>
          </div>
        </UField>
      </template>

      <template #footer>
        <Button :disabled="saving" :label="t('common.cancel')" severity="secondary" text @click="visible = false" />
        <Button
          :loading="saving"
          :disabled="!meta.valid"
          :label="t('common.save')"
          icon="pi pi-check"
          @click="emit('save', { ...draft })"
        />
      </template>
    </SectionedDialog>
  </VeeForm>
</template>

<script setup lang="ts">
import { webhookChannelNeeds } from 'unicore-common/webhooks'
import { Form as VeeForm } from 'vee-validate'
import {
  blankWebhook,
  DISCORD_REQUEST,
  NEWS_WEBHOOK_TYPE,
  WEBHOOK_TARGET_PLACEHOLDER_DEFAULT,
  WEBHOOK_TARGET_PLACEHOLDERS,
  WEBHOOK_URL_PLACEHOLDER_DEFAULT,
  WEBHOOK_URL_PLACEHOLDERS,
} from '~/constants/webhooks'
import type { WebhookDraft, WebhookKind } from '~/types/system'

const props = defineProps<{ webhook: WebhookDraft; kinds: WebhookKind[]; saving: boolean }>()
const emit = defineEmits<{ save: [webhook: WebhookDraft] }>()
const visible = defineModel<boolean>('visible', { default: false })

const { t } = useI18n()
const section = ref('main')
const draft = ref<WebhookDraft>(blankWebhook())

const typeOptions = computed(() =>
  props.kinds.map((kind) => ({ id: kind.id, label: t(`admin.webhook_type_${kind.id}`), description: t(kind.description) })),
)
const formats = computed(() => props.kinds.find((kind) => kind.id === draft.value.type)?.supports ?? [])
const isNews = computed(() => draft.value.type === NEWS_WEBHOOK_TYPE)
const isDiscord = computed(() => draft.value.request === DISCORD_REQUEST)
const needsUrl = computed(() => webhookChannelNeeds(draft.value.request ?? '', 'url'))
const needsTarget = computed(() => webhookChannelNeeds(draft.value.request ?? '', 'target'))
const targetHint = computed(() => {
  if (isDiscord.value) return t('admin.webhook_target_discord_hint')
  return draft.value.request === 'telegram' ? t('admin.webhook_target_telegram') : t('admin.webhook_target_vk')
})
const sections = computed(() => [
  { key: 'main', label: 'admin.section_main', icon: 'pi pi-info-circle' },
  { key: 'publish', label: 'admin.section_publish', icon: 'pi pi-send', hidden: !isNews.value },
])

watch(visible, (open) => {
  if (!open) return
  section.value = 'main'
  draft.value = { ...props.webhook }
})

watch(
  () => draft.value.request,
  () => {
    if (!needsUrl.value) draft.value.url = null
    if (!needsTarget.value && !isDiscord.value) draft.value.target = null
  },
)
</script>

<style scoped>
.webhook-dialog__option {
  display: flex;
  flex-direction: column;
  gap: 2px;
  white-space: normal;
}

.webhook-dialog__check {
  display: flex;
  align-items: center;
  gap: 10px;
}
</style>
