<template>
  <UPanel :title="t(editor.place.value === 'header' ? 'admin.layout_header' : 'admin.layout_footer')">
    <template #actions>
      <Button
        :label="t('admin.layout_row_add')"
        icon="pi pi-plus"
        text
        size="small"
        :disabled="!editor.editable.value"
        @click="editor.addRow()"
      />
    </template>

    <div class="layout-rows">
      <Transition name="u-rise" mode="out-in">
        <div v-if="editor.current.value.mode === 'html'" key="html" class="layout-rows__html">
          <UCallout tone="info">{{ t('admin.layout_mode_hint') }}</UCallout>
          <UField :hint="t('admin.layout_html_hint')" v-slot="{ id }">
            <Textarea
              :id="id"
              :modelValue="editor.current.value.html"
              @update:modelValue="editor.setHtml"
              class="u-mono"
              rows="18"
              spellcheck="false"
              :disabled="!editor.editable.value"
              :aria-label="t('admin.layout_block_html')"
            />
          </UField>
        </div>

        <div v-else key="builder" class="layout-rows__builder">
          <p v-if="editor.editable.value" class="layout-rows__hint">{{ t('admin.layout_drag_hint') }}</p>
          <UEmpty v-if="!editor.current.value.rows.length" icon="pi pi-table" :title="t('admin.layout_rows_empty')" />
          <TransitionGroup name="u-list" tag="div" class="layout-rows__list">
            <section v-for="(row, rowIndex) in editor.current.value.rows" :key="row.id" class="layout-row">
              <header class="layout-row__head">
                <strong class="layout-row__title">{{ t('admin.layout_row') }} {{ rowIndex + 1 }}</strong>
                <Select
                  :modelValue="row.align || 'between'"
                  class="layout-row__align"
                  :options="alignments"
                  optionLabel="name"
                  optionValue="value"
                  :aria-label="t('admin.layout_row_align')"
                  :disabled="!editor.editable.value"
                  appendTo="body"
                  @update:modelValue="(value: LayoutAlignment) => (row.align = value)"
                />
                <div class="layout-row__tools">
                  <Button
                    icon="pi pi-arrow-up"
                    text
                    severity="secondary"
                    size="small"
                    :aria-label="t('admin.layout_row_up')"
                    v-tooltip.top="t('admin.layout_row_up')"
                    :disabled="!editor.editable.value || !rowIndex"
                    @click="editor.moveRow(rowIndex, -1)"
                  />
                  <Button
                    icon="pi pi-arrow-down"
                    text
                    severity="secondary"
                    size="small"
                    :aria-label="t('admin.layout_row_down')"
                    v-tooltip.top="t('admin.layout_row_down')"
                    :disabled="!editor.editable.value || rowIndex === editor.current.value.rows.length - 1"
                    @click="editor.moveRow(rowIndex, 1)"
                  />
                  <Button
                    icon="pi pi-trash"
                    text
                    severity="danger"
                    size="small"
                    :aria-label="t('admin.delete')"
                    v-tooltip.top="t('admin.delete')"
                    :disabled="!editor.editable.value"
                    @click="editor.removeRow(rowIndex)"
                  />
                </div>
              </header>

              <div
                class="layout-blocks"
                :class="{ 'is-drop': !row.blocks.length && editor.dropsBefore(row, 0) }"
                @dragover="editor.overRow(row, $event)"
                @drop.prevent="editor.drop()"
              >
                <span v-if="!row.blocks.length" class="layout-blocks__empty">{{ t('admin.layout_block_empty') }}</span>
                <div
                  v-for="(block, blockIndex) in row.blocks"
                  :key="block.id"
                  data-chip
                  class="layout-chip"
                  :class="{
                    'is-active': editor.selected.value?.id === block.id,
                    'is-dragging': editor.dragging.value?.id === block.id,
                    'is-before': editor.dropsBefore(row, blockIndex),
                    'is-after': editor.dropsAfterLast(row, blockIndex),
                  }"
                  :draggable="editor.editable.value"
                  @dragstart="editor.startDrag(row, blockIndex, block.id, $event)"
                  @dragover="editor.overChip(row, blockIndex, $event)"
                  @dragend="editor.endDrag()"
                  @drop.prevent.stop="editor.drop()"
                >
                  <button
                    type="button"
                    class="layout-chip__main"
                    @click="editor.pick(block.id)"
                    @keydown.left.alt.prevent="editor.moveBlock(row, blockIndex, -1)"
                    @keydown.right.alt.prevent="editor.moveBlock(row, blockIndex, 1)"
                  >
                    <i :class="blockIcon(block.type)" aria-hidden="true" />
                    <span>{{ blockName(block.type) }}</span>
                  </button>
                  <button
                    v-if="editor.editable.value"
                    type="button"
                    class="layout-chip__remove"
                    :aria-label="t('admin.delete')"
                    v-tooltip.top="t('admin.delete')"
                    @click="editor.removeBlock(row, blockIndex)"
                  >
                    <i class="pi pi-times" aria-hidden="true" />
                  </button>
                </div>
                <Select
                  class="layout-blocks__add"
                  :modelValue="null"
                  :options="blockTypes"
                  optionLabel="name"
                  optionValue="value"
                  :placeholder="t('admin.layout_block_add')"
                  :aria-label="t('admin.layout_block_add')"
                  :disabled="!editor.editable.value"
                  appendTo="body"
                  @update:modelValue="(type: LayoutBlockType) => editor.addBlock(row, type)"
                />
              </div>
            </section>
          </TransitionGroup>
        </div>
      </Transition>
    </div>
  </UPanel>
</template>

<script setup lang="ts">
import { LAYOUT_ALIGNMENTS, LAYOUT_BLOCK_TYPES, type LayoutAlignment, type LayoutBlockType } from 'unicore-common/layout'
import type { useLayoutEditor } from '~/composables/useLayoutEditor'
import { layoutBlockIcon, layoutBlockName } from '~/utils/layout'

defineProps<{ editor: ReturnType<typeof useLayoutEditor> }>()

const { t } = useI18n()

const blockName = (type: LayoutBlockType) => layoutBlockName(type, t)
const blockIcon = layoutBlockIcon

const alignments = computed(() => LAYOUT_ALIGNMENTS.map((value) => ({ value, name: t(`admin.layout_align_${value}`) })))
const blockTypes = computed(() => LAYOUT_BLOCK_TYPES.map((value) => ({ value, name: blockName(value) })))
</script>

<style scoped>
.layout-rows__html,
.layout-rows__builder,
.layout-rows__list {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.layout-rows__hint {
  color: var(--u-ink-2);
  font-size: var(--u-t-sm);
}

.layout-row {
  display: flex;
  flex-direction: column;
  gap: 12px;
  padding: 12px;
  border: 1px solid var(--u-line);
  border-radius: var(--u-r-control);
  background: var(--u-panel);
}

.layout-row__head {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 8px;
}

.layout-row__title {
  font-size: var(--u-t-sm);
  font-weight: 600;
}

.layout-row__align {
  width: 208px;
  max-width: 100%;
}

.layout-row__tools {
  display: flex;
  align-items: center;
  gap: 2px;
  margin-left: auto;
}

.layout-blocks {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 8px;
  border-radius: var(--u-r-control);
  transition: box-shadow var(--u-dur) var(--u-ease);
}

.layout-blocks.is-drop {
  box-shadow: 0 0 0 2px var(--u-accent);
}

.layout-blocks__empty {
  color: var(--u-ink-2);
  font-size: var(--u-t-sm);
}

.layout-blocks__add {
  min-width: 192px;
}

.layout-chip {
  position: relative;
  display: inline-flex;
  align-items: stretch;
  height: var(--u-h-md);
  border: 1px solid var(--u-line);
  border-radius: var(--u-r-control);
  background: var(--u-input);
  transition:
    border-color var(--u-dur) var(--u-ease),
    background var(--u-dur) var(--u-ease),
    opacity var(--u-dur) var(--u-ease);
}

.layout-chip[draggable='true'] {
  cursor: grab;
}

.layout-chip[draggable='true']:active {
  cursor: grabbing;
}

.layout-chip:hover {
  border-color: var(--u-line-strong);
}

.layout-chip.is-active {
  border-color: var(--u-accent);
  background: var(--u-accent-soft);
}

.layout-chip.is-dragging {
  opacity: 0.4;
}

.layout-chip.is-before::after,
.layout-chip.is-after::after {
  content: '';
  position: absolute;
  top: -2px;
  bottom: -2px;
  width: 3px;
  border-radius: 2px;
  background: var(--u-accent);
}

.layout-chip.is-before::after {
  left: -6px;
}

.layout-chip.is-after::after {
  right: -6px;
}

.layout-chip__main {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  padding: 0 4px 0 12px;
  border: 0;
  border-radius: var(--u-r-inner) 0 0 var(--u-r-inner);
  background: none;
  color: var(--u-ink);
  font: 500 var(--u-t-sm) / 1 var(--u-font);
  white-space: nowrap;
  cursor: inherit;
}

.layout-chip__main i {
  font-size: var(--u-t-md);
  color: var(--u-ink-2);
}

.layout-chip.is-active .layout-chip__main,
.layout-chip.is-active .layout-chip__main i {
  color: var(--u-accent-text);
}

.layout-chip__remove {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 28px;
  padding: 0;
  border: 0;
  border-radius: 0 var(--u-r-inner) var(--u-r-inner) 0;
  background: none;
  color: var(--u-ink-2);
  font-size: 11px;
  cursor: pointer;
  opacity: 0.5;
  transition:
    opacity var(--u-dur) var(--u-ease),
    color var(--u-dur) var(--u-ease);
}

.layout-chip:hover .layout-chip__remove,
.layout-chip__remove:focus-visible {
  opacity: 1;
}

.layout-chip__remove:hover {
  color: var(--u-danger-text);
}

@media (max-width: 760px) {
  .layout-row__align,
  .layout-blocks__add {
    width: 100%;
    min-width: 0;
  }

  .layout-chip__remove {
    opacity: 1;
  }
}
</style>
