<template>
  <Dialog class="u-dialog-sm" v-model:visible="visible" modal :header="t('admin.api_new_key')">
    <div class="key-reveal">
      <UCallout tone="warn">{{ t('admin.api_copy_hint') }}</UCallout>
      <div class="key-reveal__row">
        <Password
          :modelValue="secret"
          :feedback="false"
          toggleMask
          readonly
          fluid
          :inputProps="{ 'aria-label': t('admin.api_key_field') }"
        />
        <Button
          v-tooltip.top="t('common.copy')"
          type="button"
          icon="pi pi-copy"
          severity="secondary"
          :aria-label="t('common.copy')"
          @click="copy(secret)"
        />
      </div>
    </div>
    <template #footer>
      <Button :label="t('admin.done')" icon="pi pi-check" @click="visible = false" />
    </template>
  </Dialog>
</template>

<script setup lang="ts">
defineProps<{ secret: string }>()
const visible = defineModel<boolean>('visible', { default: false })

const { t } = useI18n()
const { copy } = useCopy()
</script>

<style scoped>
.key-reveal {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.key-reveal__row {
  display: flex;
  align-items: center;
  gap: 8px;
}

.key-reveal__row :deep(.p-password) {
  flex: 1;
  min-width: 0;
}
</style>
