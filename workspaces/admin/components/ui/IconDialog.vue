<template>
  <Dialog v-model:visible="visible" modal class="u-dialog-sm" :header="header">
    <div class="icon-dialog">
      <IconAvatar :path="entity?.icon" size="xlarge" />
      <div class="icon-dialog__actions">
        <Button :label="t('admin.upload')" icon="pi pi-upload" :loading="loading" @click="picker?.choose()" />
        <Button
          :label="t('admin.delete')"
          icon="pi pi-trash"
          severity="secondary"
          :disabled="loading || !entity?.icon"
          @click="removeIcon"
        />
        <FileUpload
          ref="picker"
          class="icon-dialog__picker"
          mode="basic"
          name="file"
          accept="image/*"
          auto
          customUpload
          @uploader="uploadIcon"
        />
      </div>
    </div>
  </Dialog>
</template>

<script setup lang="ts">
import type { FileUploadUploaderEvent } from 'primevue/fileupload'

const props = defineProps<{ entity: { id: number | string | null; icon?: string | null } | null; endpoint: string; header: string }>()
const emit = defineEmits<{ changed: [] }>()
const visible = defineModel<boolean>('visible', { default: false })

const { t } = useI18n()
const { loading, upload, remove } = useImageUpload()
const picker = ref<{ choose: () => void }>()

const iconUrl = computed(() => `${props.endpoint}/${props.entity?.id}`)

async function uploadIcon(event: FileUploadUploaderEvent) {
  const file = ([] as File[]).concat(event.files)[0]
  const done = await upload(iconUrl.value, file)
  if (done) finish()
  else visible.value = false
}

async function removeIcon() {
  if (await remove(iconUrl.value)) finish()
}

function finish() {
  visible.value = false
  emit('changed')
}
</script>

<style scoped>
.icon-dialog {
  display: flex;
  align-items: center;
  justify-content: center;
  flex-wrap: wrap;
  gap: 24px;
}

.icon-dialog__actions {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.icon-dialog__picker {
  display: none;
}
</style>
