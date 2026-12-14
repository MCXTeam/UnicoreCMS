<template>
  <kbd class="u-kbd" :class="`is-${surface}`" data-no-stretch><slot /></kbd>
</template>

<script setup lang="ts">
withDefaults(defineProps<{ surface?: 'canvas' | 'shell' }>(), { surface: 'canvas' })

defineSlots<{ default?: () => unknown }>()
</script>

<style scoped>
.u-kbd {
  display: inline-flex;
  align-items: center;
  height: var(--u-h-2xs);
  padding: 0 6px;
  border: 1px solid var(--u-line-strong);
  border-radius: var(--u-r-tag);
  background: var(--u-panel);
  color: var(--u-ink-2);
  font: 500 var(--u-t-xs) / 1 var(--u-mono);
  white-space: nowrap;
}

.u-kbd.is-shell {
  border-color: var(--u-shell-line);
  background: transparent;
  color: var(--u-shell-ink);
}
</style>
