<template>
  <ExtensionsShell
    :title="t('admin.menu_themes')"
    kind="theme"
    :loading="loading"
    :reload="load"
    :count="loaded ? themes.length : undefined"
  >
    <div class="themes">
      <ExtensionsThemes
        v-for="side in THEME_SIDES"
        :key="side"
        :side="side"
        :themes="themes.filter((theme) => theme.side === side)"
        :locked="locked[side]"
        :loading="loading"
        :loaded="loaded"
        :busy="busy"
        @activate="setActive"
        @remove="remove"
      />
    </div>
  </ExtensionsShell>
</template>

<script setup lang="ts">
import { THEME_SIDES } from '~/constants/extensions'

const { t } = useI18n()

useHead({ title: computed(() => t('admin.menu_themes')) })

const { themes, locked, loading, saving, loaded, load, setActive } = useThemes()
const { removing, remove } = useExtensionRemoval('theme', load)

const busy = computed(() => saving.value || removing.value)

onMounted(load)
</script>

<style scoped>
.themes {
  display: flex;
  flex-direction: column;
  gap: 20px;
}
</style>
