<template>
  <Dialog class="u-dialog-sm" v-model:visible="visible" modal :header="t('admin.extension_install_title')">
    <div class="extensions-install">
      <p class="extensions-install__hint u-muted">{{ t('admin.extension_install_hint') }}</p>
      <div class="extensions-install__file">
        <Button
          :label="t('admin.choose_file')"
          icon="pi pi-file"
          severity="secondary"
          outlined
          autofocus
          :disabled="installing"
          @click="picker?.choose()"
        />
        <span class="extensions-install__name">{{ file?.name }}</span>
        <FileUpload
          ref="picker"
          :pt="{ root: { class: 'hidden' } }"
          mode="basic"
          customUpload
          :accept="EXTENSION_ARCHIVE_ACCEPT"
          @select="file = $event.files[0] ?? null"
        />
      </div>
    </div>
    <template #footer>
      <Button :disabled="installing" :label="t('common.cancel')" severity="secondary" text @click="visible = false" />
      <Button :loading="installing" :disabled="!file" :label="t('admin.extension_install_button')" icon="pi pi-check" @click="install" />
    </template>
  </Dialog>
</template>

<script setup lang="ts">
import { EXTENSION_ARCHIVE_ACCEPT } from '~/constants/extensions'
import type { ExtensionInstallResult } from '~/types/extensions'

const emit = defineEmits<{ installed: [result: ExtensionInstallResult] }>()
const visible = defineModel<boolean>('visible', { default: false })

const { t } = useI18n()
const { $api } = useNuxtApp()
const report = useExtensionInstallReport()

const picker = ref<{ choose: () => void }>()
const file = ref<File | null>(null)
const installing = ref(false)

watch(visible, (open) => {
  if (open) file.value = null
})

async function install() {
  if (!file.value) return
  const body = new FormData()
  body.append('file', file.value)
  installing.value = true
  try {
    const { data } = await $api.post<ExtensionInstallResult>('/admin/extensions', body, {
      headers: { 'Content-Type': 'multipart/form-data' },
    })
    report.installed(data)
    visible.value = false
    emit('installed', data)
  } catch (error) {
    report.failed(error)
  } finally {
    installing.value = false
  }
}
</script>

<style scoped>
.extensions-install {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.extensions-install__hint {
  font-size: var(--u-t-sm);
  line-height: 1.5;
}

.extensions-install__file {
  display: flex;
  align-items: center;
  gap: 12px;
  min-width: 0;
}

.extensions-install__name {
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  color: var(--u-ink-2);
  font-size: var(--u-t-sm);
}
</style>
