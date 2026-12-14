<template>
  <kbd class="u-kbd"><slot /></kbd>
</template>

<script setup lang="ts">
defineSlots<{ default?: () => unknown }>()
</script>

<style scoped>
.u-kbd {
  display: inline-flex;
  align-items: center;
  height: 20px;
  padding: 0 6px;
  border: 1px solid var(--u-line-strong);
  border-radius: 5px;
  background: var(--u-panel);
  color: var(--u-ink-2);
  font: 500 11px / 1 var(--u-mono);
}
</style>
