<template>
  <div class="u-empty">
    <span class="u-empty__icon" :class="{ 'is-danger': tone === 'danger' }"><i :class="icon ?? 'pi pi-inbox'" aria-hidden="true" /></span>
    <p class="u-empty__title">{{ title }}</p>
    <p v-if="text" class="u-empty__text">{{ text }}</p>
    <div v-if="$slots.actions" class="u-empty__actions">
      <slot name="actions" />
    </div>
  </div>
</template>

<script setup lang="ts">
defineProps<{ icon?: string; title: string; text?: string; tone?: 'neutral' | 'danger' }>()

defineSlots<{ actions?: () => unknown }>()
</script>

<style scoped>
.u-empty {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 8px;
  padding: 40px 24px;
  text-align: center;
}

.u-empty__icon {
  display: grid;
  place-items: center;
  width: 48px;
  height: 48px;
  margin-bottom: 4px;
  border-radius: var(--u-r-panel);
  border: 1px solid var(--u-line);
  background: var(--u-panel-sunken);
  color: var(--u-ink-2);
  font-size: 20px;
}

.u-empty__icon.is-danger {
  border-color: transparent;
  background: var(--u-danger-soft);
  color: var(--u-danger-text);
}

.u-empty__title {
  font-size: var(--u-t-lg);
  font-weight: 600;
}

.u-empty__text {
  max-width: 46ch;
  color: var(--u-ink-2);
  font-size: var(--u-t-sm);
}

.u-empty__actions {
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  gap: 8px;
  margin-top: 8px;
}
</style>
