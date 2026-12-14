<template>
  <Dialog
    :visible="visible"
    modal
    :closable="closable"
    :header="header"
    :style="width ? { width } : undefined"
    :pt="{ root: { class: ['sectioned-dialog', !width && `u-dialog-${size}`, { 'has-sections': hasSections }] }, content: { class: 'sectioned-dialog__body' } }"
    @update:visible="emit('update:visible', $event)"
  >
    <div class="sectioned-dialog__before"><slot name="before" /></div>

    <div class="sectioned-dialog__main">
      <div ref="content" class="sectioned-dialog__content">
        <Transition v-for="section in visibleSections" :key="section.key" name="sectioned-dialog-section">
          <div v-show="section.key === current" class="sectioned-dialog__section" :data-section="section.key">
            <slot :name="section.key" />
          </div>
        </Transition>
      </div>

      <nav v-if="hasSections" class="sectioned-dialog__nav" :aria-label="header" role="tablist">
        <button
          v-for="section in visibleSections"
          :key="section.key"
          type="button"
          role="tab"
          class="sectioned-dialog__tab"
          :class="{ 'is-on': section.key === current }"
          :aria-selected="section.key === current"
          @click="select(section.key)"
        >
          <i v-if="section.icon" :class="section.icon" aria-hidden="true" />
          <span>{{ t(section.label) }}</span>
          <Transition name="u-fade">
            <i v-if="invalid.includes(section.key)" class="pi pi-exclamation-circle sectioned-dialog__alert" :aria-label="t('admin.invalid_data')" role="img" />
          </Transition>
        </button>
      </nav>
    </div>

    <slot name="after" />

    <template #footer>
      <slot name="footer" />
    </template>
  </Dialog>
</template>

<script setup lang="ts">
import type { DialogSize } from '~/types/dialog'

interface DialogSection {
  key: string
  label: string
  icon?: string
  hidden?: boolean
}

const props = withDefaults(
  defineProps<{
    visible?: boolean
    header?: string
    sections: DialogSection[]
    modelValue?: string | null
    width?: string
    size?: DialogSize
    closable?: boolean
  }>(),
  { visible: false, header: '', modelValue: null, width: undefined, size: 'md', closable: false },
)

const emit = defineEmits<{ 'update:visible': [value: boolean]; 'update:modelValue': [value: string] }>()

const ERROR_SELECTOR = '.p-error, .u-field__error'

const { t } = useI18n()
const content = ref<HTMLElement>()
const current = ref<string | null>(null)
const invalid = ref<string[]>([])
let observer: MutationObserver | null = null

const visibleSections = computed(() => props.sections.filter((section) => section.hidden !== true))
const hasSections = computed(() => visibleSections.value.length > 1)

function select(key?: string) {
  if (!key) return
  current.value = key
  emit('update:modelValue', key)
}

function refreshInvalid() {
  const root = content.value
  if (!root) return

  invalid.value = visibleSections.value
    .filter((section) => {
      const node = root.querySelector(`[data-section="${section.key}"]`)
      return node ? [...node.querySelectorAll(ERROR_SELECTOR)].some((error) => !error.closest('label') && error.textContent?.trim()) : false
    })
    .map((section) => section.key)
}

function disconnect() {
  observer?.disconnect()
  observer = null
}

function observe() {
  disconnect()
  if (!content.value) return
  observer = new MutationObserver(refreshInvalid)
  observer.observe(content.value, { subtree: true, childList: true, characterData: true })
  refreshInvalid()
}

watch(
  () => props.visible,
  (visible) => {
    if (!visible) {
      disconnect()
      invalid.value = []
      return
    }
    select(visibleSections.value[0]?.key)
    nextTick(observe)
  },
)

watch(
  () => props.modelValue,
  (value) => {
    if (value && value !== current.value) current.value = value
  },
)

watch(visibleSections, (sections) => {
  if (current.value && !sections.some((section) => section.key === current.value)) select(sections[0]?.key)
})

onBeforeUnmount(disconnect)
</script>

<style>
.sectioned-dialog {
  position: relative;
  overflow: visible;
}

.sectioned-dialog .p-dialog-title {
  min-width: 0;
  overflow-wrap: anywhere;
}

.sectioned-dialog .sectioned-dialog__body {
  padding: 0;
  display: flex;
  flex-direction: column;
  min-height: 0;
  overflow-y: auto;
}

.sectioned-dialog__before {
  padding: 10px 20px;
  border-bottom: 1px solid var(--u-line);
  background: var(--u-panel-sunken);
}

.sectioned-dialog__before:empty {
  display: none;
}

.sectioned-dialog .sectioned-dialog__before .locale-bar {
  margin-bottom: 0;
}

.sectioned-dialog__main {
  display: grid;
  grid-template-columns: minmax(0, 1fr);
}

.sectioned-dialog__content {
  padding: 20px;
  min-width: 0;
}

.sectioned-dialog__section {
  display: flex;
  flex-direction: column;
  gap: 18px;
}

.sectioned-dialog-section-enter-active {
  transition:
    opacity var(--u-dur-enter) var(--u-ease),
    transform var(--u-dur-enter) var(--u-ease);
}

.sectioned-dialog-section-enter-from {
  opacity: 0;
  transform: translateY(4px);
}

.sectioned-dialog-section-leave-active {
  display: none;
}

.sectioned-dialog__nav {
  position: absolute;
  top: 0;
  left: calc(100% + 16px);
  width: 200px;
  display: flex;
  flex-direction: column;
  gap: 2px;
  padding: 8px;
  background: var(--u-panel);
  border: 1px solid var(--u-line);
  border-radius: var(--u-r-panel);
  box-shadow: var(--u-shadow-pop);
}

.sectioned-dialog__tab {
  display: flex;
  align-items: center;
  gap: 10px;
  min-height: 36px;
  padding: 0 10px;
  border: 0;
  border-radius: var(--u-r-control);
  background: none;
  color: var(--u-ink-2);
  font: 500 var(--u-t-md) / 1.2 var(--u-font);
  text-align: left;
  cursor: pointer;
  transition:
    background var(--u-dur) var(--u-ease),
    color var(--u-dur) var(--u-ease),
    box-shadow var(--u-dur) var(--u-ease);
}

.sectioned-dialog__tab span {
  flex: 1;
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.sectioned-dialog__tab i:first-child {
  width: 16px;
  text-align: center;
}

.sectioned-dialog__tab:hover {
  background: var(--u-panel-hover);
  color: var(--u-ink);
}

.sectioned-dialog__tab.is-on {
  background: var(--u-accent-soft);
  color: var(--u-accent-text);
  font-weight: 600;
}

.sectioned-dialog__alert {
  flex: none;
  font-size: 13px;
  color: var(--u-danger);
}

@media (max-width: 1400px) {
  .sectioned-dialog__nav {
    position: sticky;
    top: 0;
    z-index: 1;
    order: -1;
    width: auto;
    flex-direction: row;
    overflow-x: auto;
    padding: 8px 12px;
    border: 0;
    border-bottom: 1px solid var(--u-line);
    border-radius: 0;
    background: var(--u-panel-sunken);
    box-shadow: none;
    scrollbar-width: none;
  }

  .sectioned-dialog__tab {
    flex: none;
  }
}

@media (max-width: 900px) {
  .sectioned-dialog__content {
    padding: 16px;
  }
}
</style>
