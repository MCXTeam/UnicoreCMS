<template>
  <PanelRoot :tag="as ?? 'section'" class="u-panel">
    <header v-if="title || $slots.actions || $slots['header-meta']" class="u-panel__head">
      <div class="u-panel__heading">
        <h3 v-if="title" class="u-panel__title">{{ title }}</h3>
        <p v-if="subtitle" class="u-panel__sub">{{ subtitle }}</p>
      </div>
      <div v-if="$slots['header-meta']" class="u-panel__meta">
        <slot name="header-meta" />
      </div>
      <div v-if="$slots.actions" class="u-panel__actions">
        <slot name="actions" />
      </div>
    </header>
    <div class="u-panel__body" :class="{ 'is-flush': flush }">
      <slot />
    </div>
    <footer v-if="$slots.footer" class="u-panel__foot">
      <slot name="footer" />
    </footer>
  </PanelRoot>
</template>

<script setup lang="ts">
import { h, type FunctionalComponent } from 'vue'

const PanelRoot: FunctionalComponent<{ tag: string }> = (rootProps, { slots }) => h(rootProps.tag, slots.default?.())
PanelRoot.props = ['tag']

defineProps<{
  title?: string
  subtitle?: string
  flush?: boolean
  as?: string
}>()

defineSlots<{
  default?: () => unknown
  'header-meta'?: () => unknown
  actions?: () => unknown
  footer?: () => unknown
}>()
</script>

<style scoped>
.u-panel {
  min-width: 0;
  background: var(--u-panel);
  border: 1px solid var(--u-line);
  border-radius: var(--u-r-panel);
}

.u-panel__head {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 12px;
  min-height: 52px;
  padding: 10px 18px;
  border-bottom: 1px solid var(--u-line);
}

.u-panel__heading {
  min-width: 0;
}

.u-panel__title {
  font-size: var(--u-t-lg);
  font-weight: 600;
}

.u-panel__sub {
  color: var(--u-ink-2);
  font-size: var(--u-t-xs);
}

.u-panel__meta {
  display: flex;
  align-items: center;
  gap: 8px;
  color: var(--u-ink-2);
  font-size: var(--u-t-sm);
}

.u-panel__actions {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 8px;
  min-width: 0;
  max-width: 100%;
  margin-left: auto;
}

.u-panel__body {
  padding: 18px;
  min-width: 0;
}

.u-panel__body.is-flush {
  padding: 0;
}

.u-panel__foot {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 12px;
  padding: 10px 18px;
  border-top: 1px solid var(--u-line);
  color: var(--u-ink-2);
  font-size: var(--u-t-sm);
}

@media (max-width: 640px) {
  .u-panel__head,
  .u-panel__foot {
    padding-inline: 14px;
  }

  .u-panel__body:not(.is-flush) {
    padding: 14px;
  }
}
</style>
