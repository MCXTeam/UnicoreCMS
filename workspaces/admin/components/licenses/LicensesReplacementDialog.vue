<template>
  <Dialog class="u-dialog-md" v-model:visible="visible" modal :header="t('licensing.replacement_key')">
    <UField :label="t('licensing.key')" :hint="t('licensing.secret_once')" v-slot="{ id }">
      <Password :inputId="id" :modelValue="value" readonly :feedback="false" toggleMask fluid />
    </UField>
    <template #footer>
      <Button :label="t('common.close')" severity="secondary" text @click="visible = false" />
    </template>
  </Dialog>
</template>

<script setup lang="ts">
defineProps<{ value: string }>()
const visible = defineModel<boolean>('visible', { default: false })

const { t } = useI18n()
</script>
