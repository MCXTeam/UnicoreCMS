<template>
  <div class="extensions">
    <UPageHeader :title="title" :count="count">
      <template #actions>
        <Transition name="u-fade">
          <div v-if="tab === 'installed'" class="extensions__actions">
            <UCan :perm="PERM_EXTENSIONS_MANAGE">
              <Button :label="t('admin.extension_install')" icon="pi pi-upload" severity="secondary" outlined @click="installOpen = true" />
              <Button :label="t('admin.rebuild')" icon="pi pi-sync" severity="secondary" outlined @click="rebuild.show()" />
            </UCan>
            <Button :label="t('admin.refresh')" icon="pi pi-refresh" severity="secondary" text :loading="loading" @click="reload()" />
          </div>
        </Transition>
      </template>
    </UPageHeader>

    <Tabs v-model:value="tab">
      <TabList>
        <Tab value="installed">{{ t('admin.extensions_installed') }}</Tab>
        <Tab value="catalog">{{ t('admin.extensions_catalog') }}</Tab>
      </TabList>
      <TabPanels>
        <TabPanel value="installed"><slot /></TabPanel>
        <TabPanel value="catalog"><ExtensionsCatalog :kind="kind" @installed="rebuild.afterInstall" /></TabPanel>
      </TabPanels>
    </Tabs>

    <ExtensionsInstall v-model:visible="installOpen" @installed="rebuild.afterInstall" />
    <UpdatesRebuildDialog v-model:visible="rebuild.open.value" :preset="rebuild.sides.value" />
  </div>
</template>

<script setup lang="ts">
import type { ExtensionKind } from 'unicore-common/extensions'
import { EXTENSION_TABS, PERM_EXTENSIONS_MANAGE, type ExtensionTab } from '~/constants/extensions'
import { QUERY_KEYS } from '~/constants/query-actions'

const props = defineProps<{ title: string; kind: ExtensionKind; loading: boolean; reload: () => Promise<void>; count?: number }>()

const { t } = useI18n()

const tab = ref<ExtensionTab>('installed')
const installOpen = ref(false)
const rebuild = useExtensionRebuild(props.reload)

useQueryAction(QUERY_KEYS.tab, (value) => {
  const next = EXTENSION_TABS.find((candidate) => candidate === value)
  if (next) tab.value = next
})
</script>

<style scoped>
.extensions {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.extensions__actions {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 8px;
}
</style>
