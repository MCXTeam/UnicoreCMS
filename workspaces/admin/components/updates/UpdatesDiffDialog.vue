<template>
  <Dialog :visible="visible" modal :header="shownPath" class="updates-diff-dialog u-dialog-xl" @update:visible="close">
    <div v-if="diff" class="updates-diff">
      <div class="updates-diff__columns">
        <section v-for="key in UPDATE_DIFF_KEYS" :key="key" class="updates-diff__column">
          <h4 class="updates-diff__title">{{ t(`updates.diff.${key}`) }}</h4>
          <pre class="updates-diff__content u-mono" tabindex="0">{{ fileContentText(diff[key]) }}</pre>
        </section>
      </div>
      <UField :label="t('updates.diff.result')" v-slot="{ id }">
        <Textarea
          :id="id"
          v-model="result"
          class="updates-diff__editor u-mono"
          :disabled="!canPrepare || !editable || binary"
          :rows="12"
          spellcheck="false"
        />
      </UField>
    </div>
    <template #footer>
      <template v-if="canPrepare && editable">
        <Button :label="t('updates.keep_local')" severity="secondary" outlined :disabled="blocked" @click="resolve('local')" />
        <Button :label="t('updates.use_target')" severity="secondary" outlined :disabled="blocked" @click="resolve('target')" />
        <Button :label="t('updates.save_result')" icon="pi pi-check" :disabled="blocked || binary" @click="resolve('manual')" />
      </template>
      <Button v-else :label="t('common.close')" severity="secondary" text @click="close()" />
    </template>
  </Dialog>
</template>

<script setup lang="ts">
import { PERM_UPDATES_PREPARE, UPDATE_DIFF_KEYS } from '~/constants/updates'
import type { UpdatesState } from '~/composables/useUpdates'
import type { UpdateDiff } from '~/types/updates'
import { diffResultText, fileContentText, isBinaryResult } from '~/utils/updates'

const props = defineProps<{ state: UpdatesState }>()
const path = defineModel<string | null>('path', { default: null })

const { t } = useI18n()
const { $api } = useNuxtApp()
const { canPrepare } = useAccess({ canPrepare: PERM_UPDATES_PREPARE })
const { operation, blocked, editable, error } = props.state

const diff = ref<UpdateDiff | null>(null)
const result = ref('')
const shownPath = ref('')

const visible = computed(() => path.value !== null && diff.value !== null)
const binary = computed(() => isBinaryResult(diff.value))

function close() {
  path.value = null
}

watch(path, async (value) => {
  if (value === null || !operation.value) return
  diff.value = null
  shownPath.value = value
  try {
    const response = await $api.get<UpdateDiff>('/admin/updates/diff', { params: { id: operation.value.id, path: value } })
    if (path.value !== value) return
    diff.value = response.data
    result.value = diffResultText(response.data)
  } catch {
    error.value = t('updates.operation_failed')
    close()
  }
})

async function resolve(choice: 'local' | 'target' | 'manual') {
  if (!operation.value || path.value === null) return
  const payload = { id: operation.value.id, path: path.value, choice, ...(choice === 'manual' ? { text: result.value } : {}) }
  if (await props.state.action('resolve', payload)) close()
}
</script>

<style scoped>
.updates-diff {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.updates-diff__columns {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 16px;
}

.updates-diff__column {
  display: flex;
  flex-direction: column;
  gap: 8px;
  min-width: 0;
}

.updates-diff__title {
  font-size: var(--u-t-sm);
}

.updates-diff__content {
  max-height: 384px;
  margin: 0;
  padding: 12px 14px;
  overflow: auto;
  border-radius: var(--u-r-control);
  background: var(--u-neutral-soft);
  font-size: var(--u-t-xs);
  line-height: 1.5;
  white-space: pre-wrap;
  overflow-wrap: anywhere;
}

.updates-diff__editor {
  width: 100%;
}

:global(.updates-diff-dialog .p-dialog-title) {
  min-width: 0;
  overflow-wrap: anywhere;
}

:global(.updates-diff-dialog .p-dialog-header-actions) {
  flex-shrink: 0;
}

@media (max-width: 900px) {
  .updates-diff__columns {
    grid-template-columns: minmax(0, 1fr);
  }
}
</style>
