<template>
  <div class="lp" :class="`lp--${place}`">
    <template v-if="definition.mode === 'html'">
      <div class="lp__html" v-html="html" />
    </template>
    <template v-else>
      <div v-for="row in definition.rows" :key="row.id" class="lp__row" :class="`lp__row--${row.align || 'between'}`">
        <div
          v-for="block in row.blocks"
          :key="block.id"
          class="lp__block"
          :class="{ 'lp__block--grow': block.grow, 'lp__block--active': block.id === active }"
          role="button"
          tabindex="0"
          @keydown.enter.self.prevent="emit('pick', block.id)"
          @keydown.space.self.prevent="emit('pick', block.id)"
          @click="emit('pick', block.id)"
        >
          <template v-if="block.type === 'spacer'"><span class="lp__spacer" /></template>
          <template v-else-if="block.type === 'logo'">
            <img v-if="remote(block.image)" :src="block.image" :height="`${Math.min(block.size || 64, 48)}px`" />
            <span v-else class="lp__thumb"><i class="pi pi-image" /></span>
            <b v-if="place === 'header'">{{ sitename }}</b>
          </template>
          <template v-else-if="block.type === 'image'">
            <img v-if="remote(block.image)" :src="block.image" :height="`${Math.min(block.size || 100, 64)}px`" />
            <span v-else class="lp__thumb lp__thumb--lg"><i class="pi pi-image" /></span>
          </template>
          <template v-else-if="block.type === 'text'">
            <div>
              <h4 v-if="text(block.title)" class="lp__title">{{ text(block.title) }}</h4>
              <div class="lp__text" v-html="substitute(text(block.text))" />
            </div>
          </template>
          <template v-else-if="block.type === 'html'"><div class="lp__text" v-html="block.html" /></template>
          <template v-else-if="block.type === 'nav' || block.type === 'icons'">
            <div>
              <h4 v-if="text(block.title)" class="lp__title">{{ text(block.title) }}</h4>
              <div
                class="lp__links"
                :class="{ 'lp__links--columns': (block.columns || 1) > 1 }"
                :style="(block.columns || 1) > 1 ? { columnCount: block.columns } : {}"
              >
                <span v-for="link in block.links || []" :key="link.id" class="lp__link">
                  <i v-if="link.icon && !link.icon.includes('/')" :class="link.icon" />
                  {{ label(link) }}
                </span>
                <span v-if="!(block.links || []).length" class="lp__muted">{{ t('admin.layout_link_add') }}</span>
              </div>
            </div>
          </template>
          <template v-else-if="block.type === 'login'"
            ><span class="lp__btn lp__btn--text">{{ t('header.login') }}</span></template
          >
          <template v-else-if="block.type === 'launcher'"
            ><span class="lp__btn">{{ t('header.start') }}</span></template
          >
          <template v-else-if="block.type === 'locale'"
            ><span class="lp__pill">{{ locale.toUpperCase() }}</span></template
          >
          <template v-else-if="block.type === 'theme'"><i class="bx bxs-moon lp__icon" /></template>
          <template v-else-if="block.type === 'notifications'"><i class="bx bx-bell lp__icon" /></template>
          <template v-else-if="block.type === 'online'"> <span class="lp__dot" />{{ t('header.online') }} <b>128</b> </template>
        </div>
        <span v-if="!row.blocks.length" class="lp__muted">{{ t('admin.layout_block_empty') }}</span>
      </div>
      <p v-if="!definition.rows.length" class="lp__muted">{{ t('admin.layout_rows_empty') }}</p>
    </template>
  </div>
</template>

<script setup lang="ts">
import { useConfigStore } from '~/stores/config'
import {
  LAYOUT_PLACEHOLDER_PATTERN,
  layoutText,
  type LayoutDefinition,
  type LayoutLink,
  type LayoutPlace,
  type LayoutText,
} from 'unicore-common/layout'

const props = defineProps<{ definition: LayoutDefinition; place: LayoutPlace; locale: string; active?: string }>()

const emit = defineEmits<{ pick: [string] }>()

const { t } = useI18n()
const messages = useMessages()
const config = useRuntimeConfig()

const settings = useConfigStore()
const sitename = computed(() => String(settings.config.public_project_name || config.public.sitename || 'UnicoreCMS'))

const text = (value?: LayoutText) => layoutText(value, props.locale)

const substitute = (value: string) =>
  value.replace(/\{\{\s*sitename\s*\}\}/g, sitename.value).replace(/\{\{\s*year\s*\}\}/g, String(new Date().getFullYear()))

const remote = (value?: string) => Boolean(value && /^https?:\/\//.test(value))

const label = (link: LayoutLink) => (link.labelKey ? messages.value[link.labelKey] || link.labelKey : text(link.label))

const html = computed(() =>
  substitute(
    (props.definition.html || '').replace(new RegExp(LAYOUT_PLACEHOLDER_PATTERN.source, 'g'), (whole: string, name: string) =>
      name === 'sitename' || name === 'year' ? whole : `<span class="lp__slot">{{ ${name} }}</span>`,
    ),
  ),
)
</script>

<style scoped>
.lp {
  padding: 14px;
  border: 1px dashed var(--u-line-strong);
  border-radius: var(--u-r-control);
  background: var(--u-input);
  overflow: hidden;
}

.lp--header {
  padding: 10px 14px;
}

.lp--footer {
  background: var(--u-panel-sunken);
}

.lp--footer .lp__row {
  align-items: flex-start;
}

.lp__row {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 12px;
  min-width: 0;
}

.lp__row + .lp__row {
  margin-top: 16px;
}

.lp__row--start {
  justify-content: flex-start;
}

.lp__row--center {
  justify-content: center;
}

.lp__row--end {
  justify-content: flex-end;
}

.lp__row--between {
  justify-content: space-between;
}

.lp__block {
  display: flex;
  align-items: center;
  gap: 8px;
  min-width: 0;
  padding: 6px 8px;
  border: 1px solid transparent;
  border-radius: var(--u-r-control);
  cursor: pointer;
  transition:
    border-color var(--u-dur) var(--u-ease),
    background var(--u-dur) var(--u-ease);
}

.lp__block:hover {
  border-color: var(--u-line-strong);
}

.lp__block--active {
  border-color: var(--u-accent);
  background: var(--u-accent-soft);
}

.lp__block--grow {
  flex: 1 1 0;
}

.lp__title {
  margin-bottom: 4px;
}

.lp__spacer {
  display: block;
  width: 40px;
  border-top: 2px dotted var(--u-line-strong);
}

.lp__links {
  display: flex;
  flex-wrap: wrap;
  gap: 4px 14px;
}

.lp__links--columns {
  display: block;
}

.lp__links--columns .lp__link {
  display: flex;
  break-inside: avoid;
  padding: 2px 0;
}

.lp__link {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  white-space: nowrap;
}

.lp__thumb {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 40px;
  height: 40px;
  border: 1px dashed var(--u-line-strong);
  border-radius: var(--u-r-control);
  color: var(--u-ink-3);
}

.lp__thumb--lg {
  width: 56px;
  height: 56px;
}

.lp__btn {
  padding: 6px 14px;
  border-radius: var(--u-r-control);
  background: var(--u-accent);
  color: var(--u-accent-ink);
  white-space: nowrap;
}

.lp__btn--text {
  border: 1px solid var(--u-line-strong);
  background: none;
  color: inherit;
}

.lp__pill {
  padding: 4px 10px;
  border: 1px solid var(--u-line-strong);
  border-radius: var(--u-r-control);
}

.lp__icon {
  font-size: var(--u-t-xl);
}

.lp__dot {
  width: 8px;
  height: 8px;
  border-radius: 50%;
  background: var(--u-ok);
}

.lp__muted {
  color: var(--u-ink-3);
  font-size: var(--u-t-sm);
}

.lp__text :deep(p),
.lp__text :deep(h3) {
  margin: 0;
}

.lp__html :deep(.lp__slot) {
  display: inline-block;
  padding: 2px 8px;
  border: 1px dashed var(--u-accent);
  border-radius: var(--u-r-tag);
  color: var(--u-accent-text);
  font-size: var(--u-t-sm);
}
</style>
