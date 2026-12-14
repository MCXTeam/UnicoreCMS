<template>
  <div class="u-figures">
    <slot />
  </div>
</template>

<script setup lang="ts">
defineSlots<{ default?: () => unknown }>()
</script>

<style scoped>
.u-figures {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(0, 1fr));
  grid-auto-flow: column;
  border-bottom: 1px solid var(--u-line);
}

@media (max-width: 900px) {
  .u-figures {
    grid-auto-flow: row;
    grid-template-columns: minmax(0, 1fr);
  }

  .u-figures :deep(.u-figure) {
    border-right: 0;
    border-bottom: 1px solid var(--u-line);
  }

  .u-figures :deep(.u-figure:last-child) {
    border-bottom: 0;
  }
}
</style>
