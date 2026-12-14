<template>
  <VeeForm v-slot="{ meta }" as="div">
    <SectionedDialog v-model:visible="visible" v-model="section" :sections="SECTIONS" :header="header" size="lg" closable>
      <template #main>
        <UField v-if="editing" :label="t('admin.api_key_field')" :hint="t('admin.api_key_hint')" v-slot="{ id }">
          <InputText :id="id" class="u-mono" :modelValue="draft.hint ? `${draft.hint}…` : ''" readonly />
        </UField>
        <UField :label="t('admin.comment')" v-slot="{ id }">
          <InputText :id="id" v-model="draft.comment" :placeholder="t('admin.api_comment_placeholder')" />
        </UField>
        <UField :label="t('admin.api_servers')" :hint="t('admin.api_servers_hint')" v-slot="{ id }">
          <MultiSelect
            v-model="draft.servers"
            :inputId="id"
            :options="servers"
            optionLabel="name"
            optionValue="id"
            display="chip"
            :placeholder="t('admin.api_servers_all')"
            :showToggleAll="false"
            appendTo="body"
          />
        </UField>
        <UFormField v-model="draft.allow" name="allow" :label="t('admin.api_trusted_ips')" rules="required" v-slot="{ id, value, update }">
          <InputChips :inputId="id" :modelValue="value" @update:modelValue="update" />
        </UFormField>
      </template>
      <template #permissions>
        <UFormField v-model="draft.perms" name="perms" :label="t('admin.permissions')" rules="required" v-slot="{ value, update }">
          <PermissionsPicker :modelValue="value" required @update:modelValue="update" />
        </UFormField>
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
import { Form as VeeForm } from 'vee-validate'
import { blankApiKey } from '~/constants/api-keys'
import type { ApiKeyDraft, ServerOption } from '~/types/system'

const SECTIONS = [
  { key: 'main', label: 'admin.section_main', icon: 'pi pi-info-circle' },
  { key: 'permissions', label: 'admin.permissions', icon: 'pi pi-shield' },
]

const props = defineProps<{ token: ApiKeyDraft; editing: boolean; servers: ServerOption[]; saving: boolean }>()
const emit = defineEmits<{ save: [token: ApiKeyDraft] }>()
const visible = defineModel<boolean>('visible', { default: false })

const { t } = useI18n()
const section = ref('main')
const draft = ref<ApiKeyDraft>(blankApiKey())
const header = useDialogHeader('admin.dialog_new_api_key', visible, () => ({
  id: draft.value.secret,
  editing: props.editing,
  name: draft.value.comment,
}))

watch(visible, (open) => {
  if (!open) return
  section.value = 'main'
  draft.value = { ...props.token, perms: [...props.token.perms], allow: [...props.token.allow], servers: [...props.token.servers] }
})
</script>
