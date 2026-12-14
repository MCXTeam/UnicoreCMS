<template>
  <ExtensionsShell
    :title="t('admin.menu_modules')"
    kind="module"
    :loading="loading"
    :reload="load"
    :count="loaded ? modules.length : undefined"
  >
    <ExtensionsModules
      :modules="modules"
      :loading="loading"
      :loaded="loaded"
      :busy="busy"
      @settings="openSettings"
      @toggle="setEnabled"
      @remove="remove"
    />
    <ExtensionsModuleSettings v-model:visible="settingsOpen" :module="settingsModule" :editable="canManage" />
  </ExtensionsShell>
</template>

<script setup lang="ts">
import { PERM_EXTENSIONS_MANAGE } from '~/constants/extensions'
import type { ModuleItem } from '~/types/extensions'

const { t } = useI18n()

useHead({ title: computed(() => t('admin.menu_modules')) })

const { canManage } = useAccess({ canManage: PERM_EXTENSIONS_MANAGE })
const { modules, loading, saving, loaded, load, setEnabled } = useModules()
const { removing, remove } = useExtensionRemoval('module', load)

const settingsOpen = ref(false)
const settingsModule = ref<ModuleItem | null>(null)

const busy = computed(() => saving.value || removing.value)

function openSettings(module: ModuleItem) {
  settingsModule.value = module
  settingsOpen.value = true
}

onMounted(load)
</script>
