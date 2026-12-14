<template>
  <div class="u-empty">
    <span class="u-empty__icon"><i :class="icon ?? 'pi pi-inbox'" aria-hidden="true" /></span>
    <p class="u-empty__title">{{ title }}</p>
    <p v-if="text" class="u-empty__text">{{ text }}</p>
    <div v-if="$slots.actions" class="u-empty__actions">
      <slot name="actions" />
    </div>
  </div>
</template>

<script setup lang="ts">
defineProps<{ icon?: string; title: string; text?: string }>()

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
  border-radius: 14px;
  background: var(--u-accent-soft);
  color: var(--u-accent-text);
  font-size: 20px;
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
