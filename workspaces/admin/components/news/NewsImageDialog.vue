<template>
  <Dialog class="u-dialog-sm" v-model:visible="visible" modal :header="t('admin.news_image')">
    <div class="news-image">
      <Image v-if="news?.image" class="news-image__preview" :src="`${apiUrl}/${news.image}`" :alt="news.title" width="200" preview />
      <IconAvatar v-else size="xlarge" shape="square" />
      <div class="news-image__actions">
        <Button :label="t('admin.upload')" icon="pi pi-upload" :loading="loading" @click="picker?.choose()" />
        <Button
          :label="t('admin.delete')"
          icon="pi pi-trash"
          severity="secondary"
          :disabled="loading || !news?.image"
          @click="removeImage"
        />
        <FileUpload
          ref="picker"
          :pt="{ root: { class: 'hidden' } }"
          mode="basic"
          name="file"
          accept="image/*"
          auto
          customUpload
          @uploader="uploadImage"
        />
      </div>
    </div>
  </Dialog>
</template>

<script setup lang="ts">
import type { FileUploadUploaderEvent } from 'primevue/fileupload'
import type { NewsRow } from '~/types/content'

const props = defineProps<{ news: NewsRow | null }>()
const emit = defineEmits<{ changed: [] }>()
const visible = defineModel<boolean>('visible', { default: false })

const { t } = useI18n()
const apiUrl = useRuntimeConfig().public.apiBaseurl
const { loading, upload, remove } = useImageUpload({ uploaded: 'admin.image_updated', removed: 'admin.image_deleted' })
const picker = ref<{ choose: () => void }>()

const imageUrl = computed(() => `/news/image/${props.news?.id}`)

async function uploadImage(event: FileUploadUploaderEvent) {
  const file = ([] as File[]).concat(event.files)[0]
  const done = await upload(imageUrl.value, file)
  if (done) finish()
  else visible.value = false
}

async function removeImage() {
  if (await remove(imageUrl.value)) finish()
}

function finish() {
  visible.value = false
  emit('changed')
}
</script>

<style scoped>
.news-image {
  display: flex;
  align-items: center;
  justify-content: center;
  flex-wrap: wrap;
  gap: 24px;
}

.news-image__preview :deep(img) {
  border-radius: var(--u-r-control);
}

.news-image__actions {
  display: flex;
  flex-direction: column;
  gap: 8px;
}
</style>
