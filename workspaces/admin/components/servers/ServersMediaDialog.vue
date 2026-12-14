<template>
  <Dialog class="u-dialog-md" v-model:visible="visible" modal :header="t('admin.media_dialog')">
    <div class="media">
      <section class="media__block">
        <h4 class="media__title">{{ t('admin.server_icon') }}</h4>
        <div class="media__row">
          <IconAvatar :path="server?.icon" size="xlarge" shape="square" icon="pi pi-server" />
          <div class="media__actions">
            <Button :label="t('admin.upload')" icon="pi pi-upload" size="small" :loading="busy" @click="pickers.icon?.choose()" />
            <Button
              :label="t('admin.delete')"
              icon="pi pi-trash"
              severity="secondary"
              size="small"
              :disabled="busy || !server?.icon"
              @click="removeMedia('icon')"
            />
          </div>
        </div>
      </section>

      <section class="media__block">
        <h4 class="media__title">{{ t('admin.server_image') }}</h4>
        <div class="media__row">
          <Image v-if="server?.image" :src="mediaUrl(server.image)" width="200" preview :alt="t('admin.server_image')" />
          <Avatar v-else icon="pi pi-image" size="xlarge" shape="square" />
          <div class="media__actions">
            <Button :label="t('admin.upload')" icon="pi pi-upload" size="small" :loading="busy" @click="pickers.image?.choose()" />
            <Button
              :label="t('admin.delete')"
              icon="pi pi-trash"
              severity="secondary"
              size="small"
              :disabled="busy || !server?.image"
              @click="removeMedia('image')"
            />
          </div>
        </div>
      </section>

      <section class="media__block">
        <div class="media__head">
          <h4 class="media__title">{{ t('admin.server_gallery') }}</h4>
          <Button
            :label="t('admin.upload')"
            icon="pi pi-upload"
            size="small"
            :loading="gallery.loading.value"
            @click="pickers.gallery?.choose()"
          />
        </div>
        <TransitionGroup v-if="gallery.images.value.length" name="u-list" tag="div" class="media__gallery">
          <div v-for="image in gallery.images.value" :key="image.id" class="media__item">
            <Image :src="mediaUrl(image.file)" width="140" preview :alt="t('admin.server_gallery')" />
            <Button
              icon="pi pi-trash"
              severity="danger"
              text
              size="small"
              :aria-label="t('admin.delete')"
              v-tooltip.top="t('admin.delete')"
              :disabled="gallery.loading.value"
              @click="gallery.remove(image.id)"
            />
          </div>
        </TransitionGroup>
        <p v-else class="media__empty">{{ t('admin.server_gallery_empty') }}</p>
      </section>

      <FileUpload
        v-for="kind in PICKERS"
        :key="kind"
        :ref="(picker) => (pickers[kind] = picker as Picker | null)"
        :pt="{ root: { style: 'display: none' } }"
        mode="basic"
        name="file"
        accept="image/*"
        auto
        customUpload
        @uploader="onUpload($event, kind)"
      />
    </div>
  </Dialog>
</template>

<script setup lang="ts">
import type { FileUploadUploaderEvent } from 'primevue/fileupload'
import { SERVER_MEDIA } from '~/constants/servers'
import type { ServerMediaKind, ServerRow } from '~/types/servers'

type Picker = { choose: () => void }

const PICKERS = ['icon', 'image', 'gallery'] as const

const props = defineProps<{ server: ServerRow | null }>()
const emit = defineEmits<{ changed: [] }>()
const visible = defineModel<boolean>('visible', { default: false })

const { t } = useI18n()
const apiUrl = useRuntimeConfig().public.apiBaseurl
const gallery = useServerGallery(() => props.server?.id ?? null)
const icon = useImageUpload(SERVER_MEDIA.icon)
const image = useImageUpload(SERVER_MEDIA.image)
const pickers = reactive<Record<(typeof PICKERS)[number], Picker | null>>({ icon: null, image: null, gallery: null })

const uploaders = { icon, image }
const busy = computed(() => icon.loading.value || image.loading.value)

const mediaUrl = (path: string) => `${apiUrl}/${path}`

const firstFile = (event: FileUploadUploaderEvent) => ([] as File[]).concat(event.files)[0]

async function onUpload(event: FileUploadUploaderEvent, kind: (typeof PICKERS)[number]) {
  const file = firstFile(event)

  if (kind === 'gallery') {
    await gallery.add(file)
    return
  }

  if (await uploaders[kind].upload(`/servers/${kind}/${props.server?.id}`, file)) emit('changed')
}

async function removeMedia(kind: ServerMediaKind) {
  if (await uploaders[kind].remove(`/servers/${kind}/${props.server?.id}`)) emit('changed')
}

watch(visible, (open) => {
  if (open) gallery.load()
  else gallery.images.value = []
})
</script>

<style scoped>
.media {
  display: flex;
  flex-direction: column;
  gap: 24px;
}

.media__block {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.media__head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
}

.media__title {
  margin: 0;
  font-size: var(--u-t-md);
  font-weight: 600;
  color: var(--u-ink);
}

.media__row {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 20px;
}

.media__actions {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.media__gallery {
  display: flex;
  flex-wrap: wrap;
  gap: 12px;
}

.media__item {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 4px;
}

.media__empty {
  margin: 0;
  font-size: var(--u-t-sm);
  color: var(--u-ink-2);
}
</style>
