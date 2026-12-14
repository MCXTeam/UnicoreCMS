<template>
  <Dialog class="u-dialog-md" v-model:visible="visible" modal :closable="false" :header="t('admin.products_import_dialog')">
    <div class="import">
      <UField :label="t('admin.servers')" v-slot="{ id }">
        <StoreServerPicker
          v-model="draft.servers"
          :inputId="id"
          :options="serverOptions"
          :placeholder="draft.servers.length ? t('admin.choose_servers') : t('admin.not_chosen')"
        />
      </UField>
      <UField :label="t('admin.categories')" v-slot="{ id }">
        <StoreCategoryPicker
          v-model="draft.categories"
          :inputId="id"
          :placeholder="draft.categories.length ? t('admin.choose_categories') : t('admin.not_chosen')"
        />
      </UField>
      <div class="import__file">
        <Button
          :label="t('admin.choose_file')"
          icon="pi pi-file"
          severity="secondary"
          outlined
          :disabled="importing"
          @click="picker?.choose()"
        />
        <span class="import__name">{{ file?.name }}</span>
        <FileUpload
          ref="picker"
          :pt="{ root: { class: 'hidden' } }"
          mode="basic"
          customUpload
          :accept="ZIP_ACCEPT"
          :maxFileSize="MAX_FILE_BYTES"
          @select="file = $event.files[0] ?? null"
        />
      </div>
    </div>
    <template #footer>
      <Button :disabled="importing" :label="t('common.cancel')" icon="pi pi-times" severity="secondary" text @click="visible = false" />
      <Button :loading="importing" :disabled="!file" :label="t('admin.import_button')" icon="pi pi-check" @click="importItems" />
    </template>
  </Dialog>
</template>

<script setup lang="ts">
import type { StoreEntity, StoreServer } from '~/types/store'

const ZIP_ACCEPT = 'zip,application/octet-stream,application/zip,application/x-zip,application/x-zip-compressed'
const MAX_FILE_BYTES = 1000000

const props = defineProps<{ servers: StoreServer[] }>()
const emit = defineEmits<{ done: [] }>()
const visible = defineModel<boolean>('visible', { default: false })

const { t } = useI18n()
const { $api } = useNuxtApp()
const notify = useNotify()
const scope = useServerScope('panel.store.products.import')

const draft = ref({ servers: [] as StoreServer[], categories: [] as StoreEntity[] })
const file = ref<File | null>(null)
const picker = ref<{ choose: () => void }>()
const importing = ref(false)

const serverOptions = computed(() => scopedServers(props.servers, scope.value))

watch(visible, (open) => {
  if (!open) return
  draft.value = { servers: [], categories: [] }
  file.value = null
})

async function importItems() {
  if (!file.value) return
  importing.value = true
  const body = new FormData()
  body.append('file', file.value)
  if (draft.value.servers.length) body.append('servers', draft.value.servers.map((server) => server.id).join(','))
  if (draft.value.categories.length) body.append('categories', draft.value.categories.map((category) => category.id).join(','))
  try {
    const { data } = await $api.post('/store/products/import', body, { headers: { 'Content-Type': 'multipart/form-data' } })
    notify.success(t('admin.import_done', { count: data.length }))
    emit('done')
  } catch (error) {
    notify.error(error, 'admin.import_unsupported')
  } finally {
    importing.value = false
    visible.value = false
  }
}
</script>

<style scoped>
.import {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.import__file {
  display: flex;
  align-items: center;
  gap: 12px;
  min-width: 0;
}

.import__name {
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  color: var(--u-ink-2);
  font-size: var(--u-t-sm);
}
</style>
