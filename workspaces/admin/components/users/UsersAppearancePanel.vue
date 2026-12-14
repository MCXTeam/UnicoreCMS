<template>
  <UPanel :title="t('admin.appearance')">
    <div class="users-appearance">
      <SkinView3D class="users-appearance__stage" :width="210" :height="300" :skin="user.skin" :cloak="user.cloak" />
      <div v-if="canEditSkin || canEditCloak" class="users-appearance__actions">
        <template v-if="canEditSkin">
          <Button :label="t('admin.upload_skin')" icon="pi pi-upload" :loading="loading" @click="skinPicker?.choose()" />
          <Button
            :label="t('admin.delete_skin')"
            icon="pi pi-trash"
            severity="danger"
            outlined
            :loading="loading"
            @click="remove('skin')"
          />
          <FileUpload
            ref="skinPicker"
            :pt="{ root: { class: 'hidden' } }"
            mode="basic"
            name="file"
            accept="image/png"
            auto
            customUpload
            @uploader="upload($event, 'skin')"
          />
        </template>
        <template v-if="canEditCloak">
          <Button :label="t('admin.upload_cloak')" icon="pi pi-upload" :loading="loading" @click="cloakPicker?.choose()" />
          <Button
            :label="t('admin.delete_cloak')"
            icon="pi pi-trash"
            severity="danger"
            outlined
            :loading="loading"
            @click="remove('cloak')"
          />
          <FileUpload
            ref="cloakPicker"
            :pt="{ root: { class: 'hidden' } }"
            mode="basic"
            name="file"
            accept="image/png"
            auto
            customUpload
            @uploader="upload($event, 'cloak')"
          />
        </template>
      </div>
    </div>
  </UPanel>
</template>

<script setup lang="ts">
import type { FileUploadUploaderEvent } from 'primevue/fileupload'
import { USER_ACCESS } from '~/constants/users'
import type { UserProfile } from '~/types/users'

type SkinSlot = 'skin' | 'cloak'

const props = defineProps<{ user: UserProfile }>()
const emit = defineEmits<{ changed: [] }>()

const { t } = useI18n()
const { canEditSkin, canEditCloak } = useAccess({ canEditSkin: USER_ACCESS.canEditSkin, canEditCloak: USER_ACCESS.canEditCloak })
const {
  loading,
  upload: uploadFile,
  remove: removeFile,
} = useImageUpload({
  uploaded: 'admin.skin_updated',
  removed: 'admin.skin_deleted',
  rejected: 'admin.skin_invalid',
})

const skinPicker = ref()
const cloakPicker = ref()

const slotUrl = (slot: SkinSlot) => `/cabinet/skin/${slot}/${props.user.uuid}`

async function upload(event: FileUploadUploaderEvent, slot: SkinSlot) {
  const file = [event.files].flat()[0]
  const done = file ? await uploadFile(slotUrl(slot), file) : false
  skinPicker.value?.clear()
  cloakPicker.value?.clear()
  if (done) emit('changed')
}

async function remove(slot: SkinSlot) {
  if (await removeFile(slotUrl(slot))) emit('changed')
}
</script>

<style scoped>
.users-appearance {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 20px;
}

.users-appearance__stage {
  max-width: 100%;
  border-radius: var(--u-r-control);
  background: var(--u-panel-sunken);
}

.users-appearance__actions {
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  gap: 8px;
}
</style>
