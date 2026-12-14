<template>
  <Dialog class="u-dialog-sm" v-model:visible="visible" modal :header="header" @show="focusFirstField">
    <div ref="fields" class="users-give">
      <slot />
    </div>
    <template #footer>
      <Button :disabled="saving" :label="t('common.cancel')" severity="secondary" text @click="visible = false" />
      <Button :loading="saving" :disabled="!valid" :label="t('admin.give')" icon="pi pi-check" @click="emit('submit')" />
    </template>
  </Dialog>
</template>

<script setup lang="ts">
defineProps<{ header: string; valid: boolean; saving: boolean }>()
const emit = defineEmits<{ submit: [] }>()
const visible = defineModel<boolean>('visible', { default: false })

const { t } = useI18n()

const FOCUSABLE_FIELD = 'input:not([disabled]), textarea:not([disabled]), [tabindex="0"]'

const fields = ref<HTMLElement>()

const focusFirstField = () => fields.value?.querySelector<HTMLElement>(FOCUSABLE_FIELD)?.focus()
</script>

<style scoped>
.users-give {
  display: flex;
  flex-direction: column;
  gap: 16px;
}
</style>
