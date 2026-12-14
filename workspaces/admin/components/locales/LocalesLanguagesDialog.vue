<template>
  <Dialog class="u-dialog-md" v-model:visible="visible" modal :header="t('admin.languages')">
    <div class="locales-languages">
      <div v-if="canManage" class="locales-languages__bar">
        <Button :label="t('admin.add_language')" icon="pi pi-plus" @click="openEditor(null)" />
      </div>
      <TransitionGroup name="u-list" tag="div" class="locales-languages__list">
        <UListRow v-for="language in locales" :key="language.code" :title="language.name">
          <template #leading>
            <span class="locales-languages__code u-mono">{{ language.code }}</span>
          </template>
          <template #end>
            <div class="locales-languages__end">
              <UPill v-if="language.is_default" tone="done" icon="pi pi-star-fill" :label="t('admin.is_default')" />
              <UStatus :tone="language.enabled ? 'done' : 'off'" :label="t(language.enabled ? 'admin.enabled' : 'admin.disabled')" />
              <URowActions :actions="actionsFor(language)" :moreLabel="t('admin.more_actions')" />
            </div>
          </template>
        </UListRow>
      </TransitionGroup>
      <p class="locales-languages__hint">{{ t('admin.locales_default_hint') }}</p>
    </div>
    <LocalesLanguageDialog
      v-model:visible="editorOpen"
      :language="editing"
      :priority="locales.length"
      :saving="saving"
      :save="saveLanguage"
    />
  </Dialog>
</template>

<script setup lang="ts">
import type { RowAction } from '~/components/ui/RowActions.vue'
import type { LocaleRow } from '~/types/content'

const props = defineProps<{ locales: LocaleRow[]; canManage: boolean }>()
const emit = defineEmits<{ changed: [] }>()
const visible = defineModel<boolean>('visible', { default: false })

const { t } = useI18n()
const { saving, create, update, remove } = useLocaleLanguages(() => emit('changed'))

const editorOpen = ref(false)
const editing = ref<LocaleRow | null>(null)

function openEditor(language: LocaleRow | null) {
  editing.value = language
  editorOpen.value = true
}

const saveLanguage = (language: LocaleRow, isEditing: boolean) => (isEditing ? update(language) : create(language))

function actionsFor(language: LocaleRow): RowAction[] {
  return [
    {
      key: 'edit',
      inline: true,
      label: t('admin.edit'),
      icon: 'pi pi-pencil',
      allowed: props.canManage,
      command: () => openEditor(language),
    },
    {
      key: 'delete',
      label: t('admin.delete'),
      icon: 'pi pi-trash',
      danger: true,
      allowed: props.canManage && !language.is_default,
      command: () => remove(language.code),
    },
  ]
}
</script>

<style scoped>
.locales-languages {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.locales-languages__bar {
  display: flex;
  justify-content: flex-end;
}

.locales-languages__list {
  position: relative;
  border: 1px solid var(--u-line);
  border-radius: var(--u-r-control);
}

.locales-languages__code {
  display: grid;
  place-items: center;
  width: var(--u-h-md);
  height: var(--u-h-md);
  border-radius: var(--u-r-control);
  background: var(--u-neutral-soft);
  color: var(--u-neutral-text);
  font-weight: 600;
}

.locales-languages__end {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  justify-content: flex-end;
  gap: 12px;
}

.locales-languages__end :deep(.u-row-actions) {
  min-width: calc(var(--u-h-sm) * 2 + 2px);
}

.locales-languages__hint {
  color: var(--u-ink-2);
  font-size: var(--u-t-xs);
  line-height: 1.4;
}
</style>
