<template>
  <Dialog class="u-dialog-md" v-model:visible="visible" modal :header="t('admin.kit_servers')">
    <p class="kit-servers__hint">{{ t('admin.kit_servers_hint') }}</p>
    <ul class="kit-servers__list">
      <li v-for="server in servers" :key="server.id" class="kit-servers__item">
        <div class="kit-servers__head">
          <IconAvatar :path="server.icon" />
          <strong class="kit-servers__name">{{ server.name }}</strong>
        </div>
        <div class="kit-servers__body">
          <div class="kit-servers__media">
            <Image
              v-if="imageOf(server.id)"
              class="kit-servers__image"
              :src="`${apiUrl}/${imageOf(server.id)}`"
              :alt="server.name"
              preview
            />
            <span v-else class="kit-servers__placeholder" aria-hidden="true"><i class="pi pi-image" /></span>
            <div class="kit-servers__buttons">
              <Button
                :label="t('admin.upload')"
                icon="pi pi-upload"
                size="small"
                :loading="busyServer === server.id && loading"
                @click="choose(server.id)"
              />
              <Button
                :label="t('admin.delete')"
                icon="pi pi-trash"
                size="small"
                severity="secondary"
                :disabled="loading || !imageOf(server.id)"
                @click="removeImage(server.id)"
              />
            </div>
          </div>
          <UField :label="t('admin.kit_server_description')" v-slot="{ id }">
            <Textarea
              :id="id"
              v-model="descriptions[server.id]"
              rows="5"
              :placeholder="t('admin.kit_server_description_placeholder')"
              @change="saveDescription(server.id)"
            />
          </UField>
        </div>
      </li>
    </ul>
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
  </Dialog>
</template>

<script setup lang="ts">
import type { FileUploadUploaderEvent } from 'primevue/fileupload'
import { DONATE_URLS } from '~/constants/donate'
import type { DonateKitRow, DonateServer } from '~/types/donate'

const props = defineProps<{ kit: DonateKitRow | null; servers: DonateServer[] }>()
const emit = defineEmits<{ changed: [] }>()
const visible = defineModel<boolean>('visible', { default: false })

const { t } = useI18n()
const notify = useNotify()
const { $api } = useNuxtApp()
const apiUrl = useRuntimeConfig().public.apiBaseurl
const { loading, upload, remove } = useImageUpload({ uploaded: 'admin.image_updated', removed: 'admin.image_deleted' })

const picker = ref<{ choose: () => void }>()
const busyServer = ref<string | null>(null)
const descriptions = ref<Record<string, string>>({})

const kitUrl = (path: string, serverId: string) => `${DONATE_URLS.kits}/${path}/${serverId}/${props.kit?.id}`

const entryOf = (serverId: string) => props.kit?.servers.find((entry) => entry.server.id === serverId)
const imageOf = (serverId: string) => entryOf(serverId)?.image ?? null

watch(visible, (open) => {
  if (!open) return
  descriptions.value = Object.fromEntries(
    (props.kit?.servers ?? []).filter((entry) => entry.description).map((entry) => [entry.server.id, entry.description ?? '']),
  )
})

function choose(serverId: string) {
  busyServer.value = serverId
  picker.value?.choose()
}

async function uploadImage(event: FileUploadUploaderEvent) {
  const file = ([] as File[]).concat(event.files)[0]
  if (busyServer.value && (await upload(kitUrl('image', busyServer.value), file))) emit('changed')
}

async function removeImage(serverId: string) {
  busyServer.value = serverId
  if (await remove(kitUrl('image', serverId))) emit('changed')
}

async function saveDescription(serverId: string) {
  const description = descriptions.value[serverId] || ''
  if (description === (entryOf(serverId)?.description ?? '')) return
  try {
    await $api.patch(kitUrl('description', serverId), { description })
    emit('changed')
  } catch (error) {
    notify.error(error, 'admin.invalid_data')
  }
}
</script>

<style scoped>
.kit-servers__hint {
  margin: 0 0 16px;
  font-size: var(--u-t-sm);
  color: var(--u-ink-2);
}

.kit-servers__list {
  display: flex;
  flex-direction: column;
  gap: 16px;
  margin: 0;
  padding: 0;
  list-style: none;
}

.kit-servers__item {
  display: flex;
  flex-direction: column;
  gap: 12px;
  padding-bottom: 16px;
  border-bottom: 1px solid var(--u-line);
}

.kit-servers__item:last-child {
  padding-bottom: 0;
  border-bottom: 0;
}

.kit-servers__head {
  display: flex;
  align-items: center;
  gap: 12px;
}

.kit-servers__name {
  color: var(--u-ink);
  font-weight: 600;
}

.kit-servers__body {
  display: grid;
  grid-template-columns: minmax(0, 220px) minmax(0, 1fr);
  gap: 16px;
}

.kit-servers__media {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.kit-servers__image :deep(img) {
  display: block;
  width: 100%;
  max-height: 140px;
  object-fit: cover;
  border-radius: var(--u-r-inner);
}

.kit-servers__placeholder {
  display: flex;
  align-items: center;
  justify-content: center;
  height: 100px;
  font-size: 24px;
  color: var(--u-ink-3);
  background: var(--u-panel-sunken);
  border-radius: var(--u-r-inner);
}

.kit-servers__buttons {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

@media (max-width: 640px) {
  .kit-servers__body {
    grid-template-columns: minmax(0, 1fr);
  }
}
</style>
