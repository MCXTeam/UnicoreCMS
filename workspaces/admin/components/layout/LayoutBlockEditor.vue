<template>
  <Transition name="u-fade" mode="out-in">
    <UPanel v-if="selected" :key="selected.id" :title="blockName(selected.type)">
      <template #actions>
        <Button
          icon="pi pi-times"
          text
          severity="secondary"
          size="small"
          :aria-label="t('common.close')"
          v-tooltip.top="t('common.close')"
          @click="editor.clearSelection()"
        />
      </template>

      <div class="layout-block">
        <section v-if="hasTitle || hasContent" class="layout-block__section">
          <h4 class="layout-block__heading">{{ t('admin.layout_section_content') }}</h4>

          <UField v-if="hasTitle" :label="t('admin.layout_block_title')" v-slot="{ id }">
            <InputText
              :id="id"
              :modelValue="selected.title?.[editor.locale.value]"
              :disabled="locked"
              @update:modelValue="editor.setText('title', $event ?? '')"
            />
          </UField>

          <UField v-if="selected.type === 'text'" :label="t('admin.layout_text')" v-slot="{ id }">
            <Textarea
              :id="id"
              :modelValue="selected.text?.[editor.locale.value]"
              rows="4"
              autoResize
              :disabled="locked"
              @update:modelValue="editor.setText('text', $event ?? '')"
            />
          </UField>

          <UField v-if="selected.type === 'html'" label="HTML" v-slot="{ id }">
            <Textarea :id="id" v-model="selected.html" rows="6" class="u-mono" spellcheck="false" :disabled="locked" />
          </UField>

          <UField v-if="selected.type === 'image' || selected.type === 'logo'" :label="t('admin.layout_image')" v-slot="{ id }">
            <InputText :id="id" v-model="selected.image" placeholder="https://..." :disabled="locked" />
          </UField>

          <UField v-if="selected.type === 'image'" :label="t('admin.layout_link_url')" v-slot="{ id }">
            <InputText :id="id" v-model="selected.href" placeholder="/" :disabled="locked" />
          </UField>

          <div v-if="hasSize || selected.type === 'nav'" class="layout-block__pair">
            <UField v-if="hasSize" :label="t('admin.layout_size')" v-slot="{ id }">
              <InputNumber
                v-model="selected.size"
                :inputId="id"
                :min="LAYOUT_SIZE_RANGE.min"
                :max="LAYOUT_SIZE_RANGE.max"
                suffix=" px"
                :disabled="locked"
              />
            </UField>
            <UField v-if="selected.type === 'nav'" :label="t('admin.layout_columns')" v-slot="{ id }">
              <InputNumber
                v-model="selected.columns"
                :inputId="id"
                :min="LAYOUT_COLUMNS_RANGE.min"
                :max="LAYOUT_COLUMNS_RANGE.max"
                :disabled="locked"
              />
            </UField>
          </div>
        </section>

        <section class="layout-block__section">
          <h4 class="layout-block__heading">{{ t('admin.layout_section_display') }}</h4>

          <div class="layout-block__pair">
            <UField :label="t('admin.layout_visibility')" v-slot="{ id }">
              <Select
                :modelValue="selected.when || 'always'"
                :inputId="id"
                :options="visibility"
                optionLabel="name"
                optionValue="value"
                :disabled="locked"
                appendTo="body"
                @update:modelValue="(value: LayoutVisibility) => (selected!.when = value)"
              />
            </UField>
            <UField :label="t('admin.layout_hide_on')" v-slot="{ id }">
              <MultiSelect
                v-model="selected.hideOn"
                :inputId="id"
                :options="screens"
                optionLabel="name"
                optionValue="value"
                display="chip"
                :placeholder="t('admin.layout_hide_nowhere')"
                :disabled="locked"
                appendTo="body"
              />
            </UField>
          </div>

          <div class="layout-block__check">
            <Checkbox v-model="selected.grow" inputId="layout-grow" binary :disabled="locked" />
            <label for="layout-grow">{{ t('admin.layout_grow') }}</label>
          </div>
        </section>

        <section v-if="hasLinks" class="layout-block__section">
          <div class="layout-block__bar">
            <h4 class="layout-block__heading">{{ t('admin.layout_links') }}</h4>
            <Button :label="t('admin.layout_link_add')" icon="pi pi-plus" text size="small" :disabled="locked" @click="editor.addLink()" />
          </div>

          <p v-if="!(selected.links || []).length" class="layout-block__empty">{{ t('admin.layout_links_empty') }}</p>
          <TransitionGroup v-else name="u-list" tag="div" class="layout-block__links">
            <LayoutLinkEditor
              v-for="(link, index) in selected.links"
              :key="link.id"
              :editor="editor"
              :link="link"
              @remove="editor.removeLink(index)"
            />
          </TransitionGroup>
        </section>
      </div>
    </UPanel>

    <UPanel v-else key="empty">
      <UEmpty icon="pi pi-objects-column" :title="t('admin.layout_pick_block')" />
    </UPanel>
  </Transition>
</template>

<script setup lang="ts">
import { LAYOUT_SCREENS, LAYOUT_VISIBILITY, type LayoutBlockType, type LayoutVisibility } from 'unicore-common/layout'
import {
  LAYOUT_COLUMNS_RANGE,
  LAYOUT_CONTENT_BLOCKS,
  LAYOUT_LINKED_BLOCKS,
  LAYOUT_SIZED_BLOCKS,
  LAYOUT_SIZE_RANGE,
  LAYOUT_TITLED_BLOCKS,
} from '~/constants/content'
import type { useLayoutEditor } from '~/composables/useLayoutEditor'
import { layoutBlockName } from '~/utils/layout'

const props = defineProps<{ editor: ReturnType<typeof useLayoutEditor> }>()

const { t } = useI18n()

const selected = computed(() => props.editor.selected.value)
const locked = computed(() => !props.editor.editable.value)

const kind = computed(() => selected.value?.type)
const hasTitle = computed(() => LAYOUT_TITLED_BLOCKS.includes(kind.value as string))
const hasLinks = computed(() => LAYOUT_LINKED_BLOCKS.includes(kind.value as string))
const hasSize = computed(() => LAYOUT_SIZED_BLOCKS.includes(kind.value as string))
const hasContent = computed(() => LAYOUT_CONTENT_BLOCKS.includes(kind.value as string))

const visibility = computed(() => LAYOUT_VISIBILITY.map((value) => ({ value, name: t(`admin.layout_visibility_${value}`) })))
const screens = computed(() => LAYOUT_SCREENS.map((value) => ({ value, name: t(`admin.layout_hide_${value}`) })))

const blockName = (type: LayoutBlockType) => layoutBlockName(type, t)
</script>

<style scoped>
.layout-block {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.layout-block__section {
  display: flex;
  flex-direction: column;
  gap: 12px;
  padding-bottom: 20px;
  border-bottom: 1px solid var(--u-line);
}

.layout-block__section:last-child {
  padding-bottom: 0;
  border-bottom: 0;
}

.layout-block__heading {
  color: var(--u-ink-2);
  font-size: var(--u-t-xs);
  font-weight: 600;
  letter-spacing: 0.04em;
  text-transform: uppercase;
}

.layout-block__pair {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(160px, 1fr));
  gap: 12px;
}

.layout-block__check {
  display: flex;
  align-items: center;
  gap: 10px;
}

.layout-block__bar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
}

.layout-block__empty {
  color: var(--u-ink-2);
  font-size: var(--u-t-sm);
}

.layout-block__links {
  display: flex;
  flex-direction: column;
  gap: 8px;
}
</style>
