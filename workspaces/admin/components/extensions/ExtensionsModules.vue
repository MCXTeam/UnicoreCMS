<template>
  <UPanel flush>
    <UToolbar>
      <USearch v-model="query" />
    </UToolbar>
    <DataTable :value="rows" dataKey="id" :loading="loading">
      <template #empty>
        <div v-if="loading && !loaded" class="extensions-modules__skeleton">
          <USkeleton v-for="n in 3" :key="n" height="44px" />
        </div>
        <UEmpty v-else-if="query" icon="pi pi-search" :title="t('common.no_results')" />
        <UEmpty v-else icon="pi pi-box" :title="t('admin.modules_empty')" :text="t('admin.modules_empty_hint')" />
      </template>
      <Column :header="t('admin.name')">
        <template #body="{ data }">
          <ExtensionsIdentity
            :name="localizedText(data.name, locale)"
            :meta="`${data.id} · v${data.version}`"
            :text="localizedText(data.description, locale)"
          />
        </template>
      </Column>
      <Column :header="t('admin.modules_parts')">
        <template #body="{ data }">
          <div class="extensions-modules__parts">
            <UPill v-for="part in modulePartsOf(data)" :key="part" tone="off" :label="t(`updates.part.${part}`)" />
          </div>
        </template>
      </Column>
      <Column :header="t('admin.status')">
        <template #body="{ data }">
          <div class="extensions-modules__state">
            <UStatus :tone="moduleStatusMeta(data).tone" :label="t(moduleStatusMeta(data).label)" />
            <span v-if="data.reason" class="extensions-modules__reason">{{ t(data.reason) }}</span>
          </div>
        </template>
      </Column>
      <Column headerStyle="width: 1%">
        <template #body="{ data }">
          <div class="extensions-modules__actions"><URowActions :actions="actionsFor(data)" :moreLabel="t('admin.more_actions')" /></div>
        </template>
      </Column>
    </DataTable>
  </UPanel>
</template>

<script setup lang="ts">
import type { RowAction } from '~/components/ui/RowActions.vue'
import { PERM_EXTENSIONS_MANAGE } from '~/constants/extensions'
import type { ModuleItem } from '~/types/extensions'
import { filterExtensions, localizedText, modulePartsOf, moduleStatusMeta } from '~/utils/extensions'

const props = defineProps<{ modules: ModuleItem[]; loading: boolean; loaded: boolean; busy: boolean }>()
const emit = defineEmits<{ settings: [module: ModuleItem]; toggle: [module: ModuleItem, enabled: boolean]; remove: [module: ModuleItem] }>()

const { t } = useI18n()
const locale = useLocale()
const query = ref('')

const rows = computed(() => filterExtensions(props.modules, query.value, locale.value))

function actionsFor(module: ModuleItem): RowAction[] {
  const disabled = module.status === 'disabled'

  return [
    {
      key: 'settings',
      inline: true,
      label: t('admin.menu_settings'),
      icon: 'pi pi-cog',
      perm: PERM_EXTENSIONS_MANAGE,
      allowed: Boolean(module.config?.length) && !props.busy,
      command: () => emit('settings', module),
    },
    {
      key: 'toggle',
      inline: true,
      label: t(disabled ? 'admin.enable' : 'admin.disable'),
      icon: disabled ? 'pi pi-check' : 'pi pi-power-off',
      perm: PERM_EXTENSIONS_MANAGE,
      allowed: !props.busy && (disabled || module.status !== 'broken'),
      command: () => emit('toggle', module, disabled),
    },
    {
      key: 'remove',
      label: t('admin.delete'),
      icon: 'pi pi-trash',
      danger: true,
      perm: PERM_EXTENSIONS_MANAGE,
      allowed: !props.busy && module.status !== 'active',
      command: () => emit('remove', module),
    },
  ]
}
</script>

<style scoped>
.extensions-modules__actions {
  display: flex;
  justify-content: flex-end;
}

.extensions-modules__skeleton {
  display: flex;
  flex-direction: column;
  gap: 12px;
  padding: 8px 6px;
}

.extensions-modules__parts {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
}

.extensions-modules__state {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 4px;
}

.extensions-modules__reason {
  color: var(--u-danger-text);
  font-size: var(--u-t-xs);
}
</style>
