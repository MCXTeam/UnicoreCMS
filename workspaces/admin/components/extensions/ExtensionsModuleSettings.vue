<template>
  <Dialog class="u-dialog-xl" :visible="visible" modal :header="localizedText(module?.name, locale)" @update:visible="requestClose">
    <SettingsPanel
      v-if="module"
      ref="panel"
      :key="module.id"
      :catalogUrl="`/admin/modules/${module.id}/settings/catalog`"
      :saveUrl="`/admin/modules/${module.id}/settings`"
      :editable="editable"
      closable
      @close="visible = false"
    />
  </Dialog>
</template>

<script setup lang="ts">
import type { ModuleItem } from '~/types/extensions'
import { localizedText } from '~/utils/extensions'

defineProps<{ module: ModuleItem | null; editable: boolean }>()
const visible = defineModel<boolean>('visible', { default: false })

const locale = useLocale()
const panel = ref<{ close: () => void } | null>(null)

function requestClose(open: boolean) {
  if (!open) panel.value?.close()
}
</script>
