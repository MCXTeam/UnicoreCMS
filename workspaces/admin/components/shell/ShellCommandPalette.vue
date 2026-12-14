<template>
  <Dialog
    v-model:visible="visible"
    modal
    dismissableMask
    :showHeader="false"
    position="top"
    class="palette"
    :pt="{ root: { 'aria-label': t('admin.search_everywhere') } }"
    @show="focusInput"
    @hide="reset"
  >
    <div class="palette__input">
      <i class="pi pi-search" aria-hidden="true" />
      <input
        ref="input"
        v-model="query"
        :placeholder="t('admin.search_everywhere_hint')"
        :aria-label="t('admin.search_everywhere')"
        role="combobox"
        aria-autocomplete="list"
        :aria-activedescendant="activeId"
        @keydown.down.prevent="move(1)"
        @keydown.up.prevent="move(-1)"
        @keydown.enter.prevent="open(flat[cursor])"
      />
      <i v-if="loading" class="pi pi-spin pi-spinner palette__spinner" aria-hidden="true" />
      <kbd>Esc</kbd>
    </div>
    <div class="palette__results" role="listbox">
      <TransitionGroup name="u-fade">
        <section v-for="group in groups" :key="group.id" class="palette__group">
          <h2 class="palette__title">{{ group.title }}</h2>
          <button
            v-for="item in group.items"
            :id="`palette-${item.key}`"
            :key="item.key"
            type="button"
            role="option"
            class="palette__item"
            :class="{ 'is-on': flat[cursor]?.key === item.key }"
            :aria-selected="flat[cursor]?.key === item.key"
            @mouseenter="cursor = flat.indexOf(item)"
            @click="open(item)"
          >
            <SkinView2D v-if="item.skin !== undefined" class="palette__head" :width="28" :height="28" :skin="item.skin ?? undefined" />
            <i v-else :class="item.icon" class="palette__icon" aria-hidden="true" />
            <span class="palette__text">
              <span class="palette__label">{{ item.label }}</span>
              <span v-if="item.meta" class="palette__meta">{{ item.meta }}</span>
            </span>
            <span v-if="flat[cursor]?.key === item.key" class="palette__go">Enter</span>
          </button>
        </section>
      </TransitionGroup>
      <p v-if="!groups.length" class="palette__empty">{{ query ? t('common.no_results') : t('admin.search_everywhere_hint') }}</p>
    </div>
  </Dialog>
</template>

<script setup lang="ts">
import { usePaletteSearch, type PaletteItem } from '~/composables/usePaletteSearch'

const visible = defineModel<boolean>('visible', { default: false })

const { t } = useI18n()
const input = ref<HTMLInputElement>()
const query = ref('')
const cursor = ref(0)
const { groups, loading } = usePaletteSearch(query)

const flat = computed(() => groups.value.flatMap((group) => group.items))
const activeId = computed(() => (flat.value[cursor.value] ? `palette-${flat.value[cursor.value].key}` : undefined))

watch(groups, () => (cursor.value = 0))

function move(step: number) {
  if (!flat.value.length) return
  cursor.value = (cursor.value + step + flat.value.length) % flat.value.length
}

async function open(item?: PaletteItem) {
  if (!item) return
  visible.value = false
  await navigateTo(item.to)
}

function focusInput() {
  nextTick(() => input.value?.focus())
}

function reset() {
  query.value = ''
  cursor.value = 0
}
</script>

<style scoped>
.palette__input {
  display: flex;
  align-items: center;
  gap: 12px;
  height: 56px;
  padding: 0 18px;
  border-bottom: 1px solid var(--u-line);
}

.palette__input > i {
  color: var(--u-ink-2);
}

.palette__input input {
  flex: 1;
  min-width: 0;
  border: 0;
  outline: none;
  background: none;
  color: var(--u-ink);
  font: 400 var(--u-t-lg) / 1.4 var(--u-font);
}

.palette__input input:focus-visible {
  box-shadow: none;
}

.palette__input input::placeholder {
  color: var(--u-ink-3);
}

.palette__input kbd {
  font-size: 11px;
  color: var(--u-ink-3);
  border: 1px solid var(--u-line);
  border-radius: 5px;
  padding: 1px 6px;
}

.palette__results {
  max-height: min(60vh, 520px);
  overflow-y: auto;
  padding: 6px 8px 8px;
}

.palette__group + .palette__group {
  border-top: 1px solid var(--u-line);
  margin-top: 6px;
  padding-top: 6px;
}

.palette__title {
  font-size: var(--u-t-xs);
  font-weight: 600;
  color: var(--u-ink-2);
  padding: 6px 10px;
  letter-spacing: 0;
}

.palette__item {
  display: flex;
  align-items: center;
  gap: 12px;
  width: 100%;
  min-height: 44px;
  padding: 6px 10px;
  border: 0;
  border-radius: var(--u-r-control);
  background: none;
  color: var(--u-ink);
  text-align: left;
  cursor: pointer;
  transition: background var(--u-dur-fast) var(--u-ease);
}

.palette__item.is-on {
  background: var(--u-accent-soft);
}

.palette__head {
  flex: none;
  width: 28px;
  height: 28px;
  border-radius: 7px;
  overflow: hidden;
  image-rendering: pixelated;
}

.palette__icon {
  width: 28px;
  text-align: center;
  color: var(--u-ink-2);
}

.palette__text {
  display: flex;
  flex-direction: column;
  min-width: 0;
}

.palette__label {
  font-weight: 550;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.palette__meta {
  font-size: var(--u-t-xs);
  color: var(--u-ink-2);
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.palette__go {
  margin-left: auto;
  font-size: var(--u-t-xs);
  color: var(--u-ink-2);
}

.palette__spinner {
  color: var(--u-ink-3);
}

.palette__empty {
  padding: 24px 10px;
  text-align: center;
  color: var(--u-ink-2);
  font-size: var(--u-t-sm);
}
</style>

<style>
.p-dialog.palette {
  width: min(640px, calc(100vw - 32px));
  margin-top: 12vh;
  overflow: hidden;
}

.p-dialog.palette .p-dialog-content {
  padding: 0;
}
</style>
