<template>
  <div class="rows-editor">
    <div v-if="rows.length" class="rows-editor__head" :style="{ gridTemplateColumns: template }" aria-hidden="true">
      <span v-for="column in columns" :key="column.key">{{ column.header }}</span>
      <span />
    </div>
    <TransitionGroup name="u-list" tag="div" class="rows-editor__list">
      <div v-for="(row, index) in rows" :key="keyOf(row)" class="rows-editor__row" :style="{ gridTemplateColumns: template }">
        <label v-for="column in columns" :key="column.key" class="rows-editor__cell">
          <span class="rows-editor__label">{{ column.header }}</span>
          <InputNumber
            v-if="column.type === 'number'"
            v-model="row[column.key]"
            :useGrouping="false"
            :placeholder="column.placeholder"
            inputClass="u-mono"
          />
          <InputText v-else v-model="row[column.key]" :class="{ 'u-mono': column.type === 'mono' }" :placeholder="column.placeholder" />
        </label>
        <div class="rows-editor__tools">
          <template v-if="reorderable">
            <Button
              icon="pi pi-arrow-up"
              text
              severity="secondary"
              size="small"
              :disabled="index === 0"
              :aria-label="moveUpLabel"
              v-tooltip.top="moveUpLabel"
              @click="move(index, -1)"
            />
            <Button
              icon="pi pi-arrow-down"
              text
              severity="secondary"
              size="small"
              :disabled="index === rows.length - 1"
              :aria-label="moveDownLabel"
              v-tooltip.top="moveDownLabel"
              @click="move(index, 1)"
            />
          </template>
          <Button
            icon="pi pi-trash"
            text
            severity="secondary"
            size="small"
            :aria-label="removeLabel"
            v-tooltip.top="removeLabel"
            @click="remove(index)"
          />
        </div>
      </div>
    </TransitionGroup>
    <p v-if="!rows.length" class="rows-editor__empty">{{ emptyLabel }}</p>
    <Button :label="addLabel" icon="pi pi-plus" severity="secondary" size="small" class="rows-editor__add" @click="add" />
  </div>
</template>

<script setup lang="ts" generic="Row extends Record<string, any>">
export interface RowsEditorColumn {
  key: string
  header: string
  weight?: number
  type?: 'text' | 'mono' | 'number'
  placeholder?: string
}

const props = defineProps<{
  columns: RowsEditorColumn[]
  blank: () => Row
  addLabel: string
  removeLabel: string
  emptyLabel: string
  moveUpLabel?: string
  moveDownLabel?: string
  reorderable?: boolean
}>()

const rows = defineModel<Row[]>({ required: true })

const keys = new WeakMap<object, number>()
let counter = 0

const keyOf = (row: Row) => {
  if (!keys.has(row)) keys.set(row, counter++)
  return keys.get(row)
}

const template = computed(
  () => `${props.columns.map((column) => `minmax(0, ${column.weight ?? 1}fr)`).join(' ')} ${props.reorderable ? '96px' : '48px'}`,
)

function add() {
  rows.value = [...rows.value, props.blank()]
}

function remove(index: number) {
  rows.value = rows.value.filter((_row, position) => position !== index)
}

function move(index: number, offset: number) {
  const next = [...rows.value]
  next.splice(index + offset, 0, ...next.splice(index, 1))
  rows.value = next
}
</script>

<style scoped>
.rows-editor {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.rows-editor__head,
.rows-editor__row {
  display: grid;
  align-items: center;
  gap: 8px;
}

.rows-editor__head {
  padding-bottom: 4px;
  color: var(--u-ink-2);
  font-size: var(--u-t-xs);
  font-weight: 550;
}

.rows-editor__list {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.rows-editor__cell {
  display: block;
  min-width: 0;
}

.rows-editor__cell :deep(.p-inputnumber),
.rows-editor__cell :deep(.p-inputtext) {
  width: 100%;
}

.rows-editor__label {
  display: none;
  margin-bottom: 4px;
  color: var(--u-ink-2);
  font-size: var(--u-t-xs);
  font-weight: 550;
}

.rows-editor__tools {
  display: flex;
  justify-content: flex-end;
}

.rows-editor__empty {
  margin: 0;
  padding: 12px 0;
  color: var(--u-ink-2);
  font-size: var(--u-t-sm);
  text-align: center;
}

.rows-editor__add {
  align-self: flex-start;
}

@media (max-width: 560px) {
  .rows-editor__head {
    display: none;
  }

  .rows-editor__row {
    grid-template-columns: minmax(0, 1fr) !important;
    padding: 12px;
    border: 1px solid var(--u-line);
    border-radius: var(--u-r-control);
  }

  .rows-editor__label {
    display: block;
  }
}
</style>
