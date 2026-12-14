<template>
  <section class="settings" :aria-busy="loading || saving || uploading">
    <Transition name="u-rise">
      <UCallout v-if="error" tone="danger" class="settings__error">{{ t(error) }}</UCallout>
    </Transition>

    <div v-if="loading && !catalog.fields.length" class="settings__loading">
      <USkeleton height="44px" />
      <USkeleton height="220px" />
      <USkeleton height="140px" />
    </div>

    <div v-else-if="catalog.fields.length" class="settings__layout">
      <UPanel as="nav" flush class="settings__nav" :aria-label="t('settings.categories')">
        <button
          v-for="category in catalog.categories"
          :key="category.id"
          type="button"
          class="settings__tab"
          :class="{ 'is-on': active === category.id && !search }"
          :aria-current="active === category.id && !search ? 'page' : undefined"
          @click="select(category.id)"
        >
          <i :class="category.icon || 'pi pi-sliders-h'" aria-hidden="true" />
          <span class="settings__tab-label">{{ categoryLabel(category) }}</span>
          <span v-if="changedIn(category.id)" class="settings__badge u-num">{{ changedIn(category.id) }}</span>
        </button>
      </UPanel>

      <UPanel flush class="settings__main">
        <UToolbar>
          <USearch v-model="search" :placeholder="t('settings.search')" />
          <Button
            type="button"
            :label="t('admin.refresh')"
            icon="pi pi-refresh"
            severity="secondary"
            outlined
            :disabled="loading || saving || uploading"
            @click="refresh"
          />
          <template #end>
            <label class="settings__technical" :for="`${uid}-technical`">
              <ToggleSwitch v-model="technical" :inputId="`${uid}-technical`" />
              {{ t('settings.show_keys') }}
            </label>
          </template>
        </UToolbar>

        <UCallout v-if="!editable" tone="info" icon="pi pi-lock" class="settings__readonly">{{ t('settings.readonly') }}</UCallout>

        <Transition name="u-fade" mode="out-in">
          <div :key="search.trim() ? 'search' : active" class="settings__groups">
            <UEmpty
              v-if="search.trim() && !visible.length"
              icon="pi pi-search"
              :title="t('settings.no_results')"
              :text="t('settings.no_results_hint')"
            >
              <template #actions>
                <Button :label="t('settings.clear_search')" severity="secondary" outlined @click="search = ''" />
              </template>
            </UEmpty>
            <section v-for="category in visible" :key="category.id" class="settings__group">
              <header class="settings__group-head">
                <h2 class="settings__group-title">{{ categoryLabel(category) }}</h2>
                <p v-if="category.hint" class="settings__group-hint">{{ t(category.hint) }}</p>
              </header>
              <div class="settings__list">
                <SettingField
                  v-for="field in fieldsIn(category.id)"
                  :key="field.key"
                  :inputId="`${uid}-${field.key}`"
                  v-model="draft[field.key]"
                  :field="field"
                  :disabled="!editable || loading || saving"
                  :changed="isChanged(field)"
                  :error="fieldErrors[field.key]"
                  :technical="technical"
                  @uploading="$event ? pendingUploads.add(field.key) : pendingUploads.delete(field.key)"
                />
                <UEmpty v-if="!search.trim() && !fieldsIn(category.id).length" icon="pi pi-sliders-h" :title="t('settings.empty')" />
              </div>
            </section>
          </div>
        </Transition>

        <footer v-if="editable || closable" class="settings__foot">
          <UStatus class="settings__status" :tone="statusTone" role="status" aria-live="polite">{{ statusText }}</UStatus>
          <Button v-if="closable" :label="t('settings.close')" severity="secondary" text :disabled="saving || uploading" @click="close" />
          <Button
            v-if="changes.length"
            icon="pi pi-undo"
            :label="t('settings.discard')"
            severity="secondary"
            text
            :disabled="saving || uploading"
            @click="discard"
          />
          <Button
            v-if="editable"
            :label="t('common.save')"
            icon="pi pi-check"
            :disabled="!changes.length || loading || uploading"
            :loading="saving"
            @click="save"
          />
        </footer>
      </UPanel>
    </div>
  </section>
</template>

<script setup lang="ts">
import { HTTP_STATUS } from '~/constants/http'
import { settingIssue, type SettingsCatalog, type SettingsCategory, type SettingsField } from 'unicore-api'
import { useConfigStore } from '~/stores/config'
import { useLocale } from '~/composables/useLocale'
import { onBeforeRouteLeave } from 'vue-router'
import { isAxiosError } from 'axios'

const props = withDefaults(defineProps<{ catalogUrl?: string; saveUrl?: string; editable?: boolean; closable?: boolean }>(), {
  catalogUrl: '/config/settings',
  saveUrl: '/config/settings',
  editable: true,
})
const emit = defineEmits<{ close: []; saved: [] }>()
const { $api } = useNuxtApp()
const { t } = useI18n()
const notify = useNotify()
const locale = useLocale()
const confirm = useConfirmAction()
const uid = useId()
const catalog = ref<SettingsCatalog>({ categories: [], fields: [] })
const draft = reactive<Record<string, string | null>>({})
const search = ref('')
const active = ref('')
const technical = ref(false)
const loading = ref(false)
const saving = ref(false)
const pendingUploads = reactive(new Set<string>())
const uploading = computed(() => pendingUploads.size > 0)
const saved = ref(false)
const error = ref('')
const fieldErrors = ref<Record<string, string>>({})
const categoryLabel = (category: SettingsCategory) =>
  typeof category.label === 'string'
    ? t(category.label)
    : category.label[locale.value] || category.label.en || category.label.ru || Object.values(category.label)[0]
const isChanged = (field: SettingsField) => draft[field.key] !== field.value
const changes = computed(() =>
  catalog.value.fields.filter(isChanged).map((field) => ({ key: field.key, value: draft[field.key], expected: field.value })),
)
const changedIn = (category: string) => catalog.value.fields.filter((field) => field.category === category && isChanged(field)).length
const matches = (field: SettingsField) =>
  [field.key, field.label ? t(field.label) : '', field.hint ? t(field.hint) : '']
    .join(' ')
    .toLocaleLowerCase()
    .includes(search.value.trim().toLocaleLowerCase())
const fieldsIn = (category: string) =>
  catalog.value.fields.filter((field) => field.category === category && (!search.value.trim() || matches(field)))
const visible = computed(() =>
  catalog.value.categories.filter((category) => (search.value.trim() ? fieldsIn(category.id).length : category.id === active.value)),
)
const statusText = computed(() =>
  uploading.value
    ? t('settings.uploading')
    : changes.value.length
      ? t('settings.unsaved', { count: changes.value.length })
      : saved.value
        ? t('settings.saved')
        : t('settings.no_changes'),
)
const statusTone = computed(() => (changes.value.length || uploading.value ? 'active' : saved.value ? 'done' : 'off'))

function accept(value: SettingsCatalog) {
  catalog.value = value
  for (const field of value.fields) draft[field.key] = field.value
  if (!value.categories.some((category) => category.id === active.value)) active.value = value.categories[0]?.id || ''
  fieldErrors.value = {}
}

async function load() {
  loading.value = true
  error.value = ''
  try {
    accept((await $api.get(props.catalogUrl)).data)
  } catch {
    error.value = 'settings.error.load'
  } finally {
    loading.value = false
  }
}

function confirmDiscard(): Promise<boolean> {
  if (!changes.value.length) return Promise.resolve(true)
  return confirm.decide({
    header: t('settings.leave_title'),
    message: t('settings.leave_message'),
    acceptLabel: t('settings.discard'),
    rejectLabel: t('settings.keep_editing'),
    danger: true,
  })
}
async function refresh() {
  if (saving.value || uploading.value) return
  if (await confirmDiscard()) {
    saved.value = false
    await load()
  }
}
async function discard() {
  if (saving.value || uploading.value) return
  if (await confirmDiscard()) {
    accept(catalog.value)
    error.value = ''
    saved.value = false
  }
}
async function close() {
  if (!saving.value && !uploading.value && (await confirmDiscard())) emit('close')
}
function select(id: string) {
  active.value = id
  search.value = ''
}

async function save() {
  if (!props.editable || loading.value || saving.value || uploading.value || !changes.value.length) return
  fieldErrors.value = {}
  for (const change of changes.value) {
    const field = catalog.value.fields.find((item) => item.key === change.key)!
    const issue = settingIssue(field, change.value)
    if (issue) fieldErrors.value[field.key] = issue
  }
  if (Object.keys(fieldErrors.value).length) {
    revealError()
    return
  }
  saving.value = true
  error.value = ''
  try {
    accept((await $api.patch(props.saveUrl, { changes: changes.value })).data)
    saved.value = true
    notify.success(t('settings.saved'))
    emit('saved')
    await useConfigStore()
      .fetch()
      .catch(() => undefined)
  } catch (failure: unknown) {
    const response = isAxiosError<{ fields?: Record<string, string> }>(failure) ? failure.response : undefined
    fieldErrors.value = response?.data?.fields || {}
    error.value = response?.status === HTTP_STATUS.conflict ? 'settings.error.conflict' : 'settings.error.save'
    revealError()
  } finally {
    saving.value = false
  }
}
function revealError() {
  const field = catalog.value.fields.find((item) => fieldErrors.value[item.key])
  if (field) {
    select(field.category)
    void nextTick(() => document.getElementById(`${uid}-${field.key}`)?.focus())
  }
}
function beforeUnload(event: BeforeUnloadEvent) {
  if (changes.value.length || uploading.value) {
    event.preventDefault()
    event.returnValue = ''
  }
}
onMounted(() => {
  void load()
  window.addEventListener('beforeunload', beforeUnload)
})
onBeforeUnmount(() => window.removeEventListener('beforeunload', beforeUnload))
onBeforeRouteLeave(() => (saving.value || uploading.value ? false : confirmDiscard()))
defineExpose({ close, saving })
</script>

<style scoped>
.settings {
  display: flex;
  flex-direction: column;
  gap: 16px;
  min-width: 0;
}

.settings__loading {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.settings__layout {
  display: grid;
  grid-template-columns: 272px minmax(0, 1fr);
  gap: 16px;
  align-items: start;
}

.settings__nav {
  position: sticky;
  top: 24px;
}

.settings__nav :deep(.u-panel__body) {
  display: flex;
  flex-direction: column;
  gap: 2px;
  padding: 8px;
}

.settings__tab {
  display: flex;
  align-items: center;
  gap: 10px;
  min-height: var(--u-h-md);
  padding: 0 10px;
  border: 0;
  border-radius: var(--u-r-control);
  background: transparent;
  color: var(--u-ink-2);
  font: inherit;
  font-weight: 500;
  text-align: left;
  cursor: pointer;
  transition:
    background var(--u-dur) var(--u-ease),
    color var(--u-dur) var(--u-ease);
}

.settings__tab:hover {
  background: var(--u-panel-hover);
  color: var(--u-ink);
}

.settings__tab:focus-visible {
  outline: 2px solid var(--u-focus);
  outline-offset: 2px;
}

.settings__tab.is-on {
  background: var(--u-accent-soft);
  color: var(--u-accent-text);
  font-weight: 600;
}

.settings__tab .pi {
  width: 18px;
  font-size: 15px;
  text-align: center;
}

.settings__tab-label {
  min-width: 0;
  overflow-wrap: anywhere;
}

.settings__badge {
  display: grid;
  place-items: center;
  min-width: 20px;
  height: 20px;
  margin-left: auto;
  padding: 0 6px;
  border-radius: var(--u-r-tag);
  background: var(--u-info-soft);
  color: var(--u-info-text);
  font-size: var(--u-t-xs);
  font-weight: 600;
}

.settings__main {
  display: flex;
  flex-direction: column;
}

.settings__technical {
  display: flex;
  align-items: center;
  gap: 10px;
  font-size: var(--u-t-sm);
  font-weight: 500;
  cursor: pointer;
}

.settings__readonly {
  margin: 16px 20px 0;
}

.settings__group-head {
  padding: 20px 20px 4px;
}

.settings__group-title {
  font-size: var(--u-t-xl);
  font-weight: 650;
  letter-spacing: -0.01em;
}

.settings__group-hint {
  margin-top: 2px;
  color: var(--u-ink-2);
  font-size: var(--u-t-sm);
}

.settings__group + .settings__group {
  margin-top: 8px;
}

.settings__list {
  padding: 0 20px;
}

.settings__foot {
  position: sticky;
  bottom: 0;
  z-index: 5;
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 8px;
  margin-top: 8px;
  padding: 12px 20px;
  border-top: 1px solid var(--u-line);
  border-radius: 0 0 var(--u-r-panel) var(--u-r-panel);
  background: var(--u-panel);
}

.settings__status {
  margin-right: auto;
}

@media (max-width: 1000px) {
  .settings__layout {
    grid-template-columns: minmax(0, 1fr);
  }

  .settings__nav {
    position: static;
  }

  .settings__nav :deep(.u-panel__body) {
    flex-direction: row;
    overflow-x: auto;
    scrollbar-width: none;
  }

  .settings__tab {
    flex: none;
    white-space: nowrap;
  }
}

@media (max-width: 640px) {
  .settings__group-head,
  .settings__list,
  .settings__foot {
    padding-inline: 14px;
  }

  .settings__readonly {
    margin-inline: 14px;
  }

  .settings__status {
    flex-basis: 100%;
  }

  .settings__foot > :last-child {
    margin-left: auto;
  }
}
</style>
