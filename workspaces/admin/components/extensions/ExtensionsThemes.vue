<template>
  <UPanel flush :title="t(section.title)">
    <DataTable :value="themes" dataKey="id" :loading="loading">
      <template #empty>
        <div v-if="loading && !loaded" class="extensions-themes__skeleton">
          <USkeleton v-for="n in 2" :key="n" height="44px" />
        </div>
        <UEmpty v-else icon="pi pi-palette" :title="t('admin.themes_empty')" :text="t('admin.themes_empty_hint')" />
      </template>
      <Column :header="t('admin.name')">
        <template #body="{ data }">
          <ExtensionsIdentity
            :name="localizedText(data.name, locale)"
            :meta="`${data.id} · v${data.version}`"
            :text="data.replaces.length ? t('admin.theme_replaces', { pages: data.replaces.join(', ') }) : undefined"
          />
        </template>
      </Column>
      <Column :header="t('admin.status')">
        <template #body="{ data }">
          <div class="extensions-themes__state">
            <UStatus :tone="themeStatusMeta(data).tone" :label="t(themeStatusMeta(data).label)" />
            <span v-if="data.reason" class="extensions-themes__reason">{{ t(data.reason) }}</span>
          </div>
        </template>
      </Column>
      <Column headerStyle="width: 1%">
        <template #body="{ data }">
          <div class="extensions-themes__actions"><URowActions :actions="actionsFor(data)" :moreLabel="t('admin.more_actions')" /></div>
        </template>
      </Column>
    </DataTable>
    <template #footer>
      <UCallout class="extensions-themes__note" :tone="locked ? 'warn' : 'info'">{{ t(locked ? section.locked : section.hint) }}</UCallout>
    </template>
  </UPanel>
</template>

<script setup lang="ts">
import type { RowAction } from '~/components/ui/RowActions.vue'
import { PERM_EXTENSIONS_MANAGE, THEME_SECTIONS, type ThemeSide } from '~/constants/extensions'
import type { ThemeItem } from '~/types/extensions'
import { localizedText, themeStatusMeta } from '~/utils/extensions'

const props = defineProps<{ side: ThemeSide; themes: ThemeItem[]; locked: boolean; loading: boolean; loaded: boolean; busy: boolean }>()
const emit = defineEmits<{ activate: [id: string | null, side: ThemeSide]; remove: [theme: ThemeItem] }>()

const { t } = useI18n()
const locale = useLocale()

const section = computed(() => THEME_SECTIONS[props.side])
const frozen = computed(() => props.busy || props.locked)

function actionsFor(theme: ThemeItem): RowAction[] {
  const active = theme.status === 'active'

  return [
    {
      key: 'toggle',
      inline: true,
      label: t(active ? 'admin.theme_deactivate' : 'admin.theme_activate'),
      icon: active ? 'pi pi-power-off' : 'pi pi-check',
      perm: PERM_EXTENSIONS_MANAGE,
      allowed: !frozen.value && (active || theme.status === 'available'),
      command: () => emit('activate', active ? null : theme.id, props.side),
    },
    {
      key: 'remove',
      label: t('admin.delete'),
      icon: 'pi pi-trash',
      danger: true,
      perm: PERM_EXTENSIONS_MANAGE,
      allowed: !props.busy && !active,
      command: () => emit('remove', theme),
    },
  ]
}
</script>

<style scoped>
.extensions-themes__actions {
  display: flex;
  justify-content: flex-end;
}

.extensions-themes__skeleton {
  display: flex;
  flex-direction: column;
  gap: 12px;
  padding: 8px 6px;
}

.extensions-themes__note {
  flex: 1;
}

.extensions-themes__state {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 4px;
}

.extensions-themes__reason {
  color: var(--u-danger-text);
  font-size: var(--u-t-xs);
}
</style>
