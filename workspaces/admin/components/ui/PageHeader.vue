<template>
  <header class="u-page-head">
    <div class="u-page-head__main">
      <nav v-if="crumbs?.length" class="u-page-head__crumbs">
        <template v-for="(crumb, index) in crumbs" :key="index">
          <i v-if="index" class="pi pi-chevron-right" aria-hidden="true" />
          <NuxtLink v-if="crumb.to" :to="crumb.to" class="u-page-head__crumb">{{ crumb.label }}</NuxtLink>
          <span v-else class="u-page-head__crumb" aria-current="page">{{ crumb.label }}</span>
        </template>
      </nav>
      <h1 class="u-page-head__title">
        <span class="u-page-head__text">{{ title ?? navigationTitle }}</span>
        <span v-if="count !== undefined" class="u-page-head__count">{{ count }}</span>
        <slot name="meta" />
      </h1>
      <p v-if="subtitle" class="u-page-head__sub">{{ subtitle }}</p>
    </div>
    <div v-if="$slots.actions" class="u-page-head__actions">
      <slot name="actions" />
    </div>
  </header>
</template>

<script setup lang="ts">
import type { Crumb } from '~/types/ui'

defineProps<{
  title?: string
  subtitle?: string
  count?: number | string
  crumbs?: Crumb[]
}>()

defineSlots<{ actions?: () => unknown; meta?: () => unknown }>()

const navigationTitle = useNavigationTitle()
</script>

<style scoped>
.u-page-head {
  display: flex;
  align-items: flex-end;
  flex-wrap: wrap;
  gap: 16px;
}

.u-page-head__main {
  min-width: 0;
}

.u-page-head__crumbs {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 6px;
  margin-bottom: 6px;
  color: var(--u-ink-2);
  font-size: var(--u-t-sm);
}

.u-page-head__crumbs i {
  font-size: 10px;
  color: var(--u-ink-3);
}

.u-page-head__crumb {
  color: var(--u-ink-2);
  border-radius: var(--u-r-tag);
  transition: color var(--u-dur) var(--u-ease);
}

a.u-page-head__crumb:hover {
  color: var(--u-ink);
}

.u-page-head__title {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 12px;
}

.u-page-head__count {
  display: inline-flex;
  align-items: center;
  height: var(--u-h-xs);
  padding: 0 8px;
  border-radius: var(--u-r-tag);
  background: var(--u-neutral-soft);
  color: var(--u-neutral-text);
  font-size: var(--u-t-sm);
  font-weight: 600;
  letter-spacing: 0;
  font-variant-numeric: tabular-nums;
}

.u-page-head__sub {
  margin-top: 4px;
  color: var(--u-ink-2);
  font-size: var(--u-t-sm);
}

.u-page-head__actions {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 8px;
  min-width: 0;
  max-width: 100%;
  margin-left: auto;
}

@media (max-width: 900px) {
  .u-page-head__title {
    font-size: var(--u-t-xl);
  }

  .u-page-head__actions {
    width: 100%;
    margin-left: 0;
  }
}
</style>
