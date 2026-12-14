<template>
  <div class="u-toolbar" role="toolbar">
    <slot />
    <div v-if="$slots.end" class="u-toolbar__end">
      <slot name="end" />
    </div>
  </div>
</template>

<script setup lang="ts">
defineSlots<{ default?: () => unknown; end?: () => unknown }>()
</script>

<style scoped>
.u-toolbar {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 8px;
  padding: 12px 18px;
  border-bottom: 1px solid var(--u-line);
}

.u-toolbar__end {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 8px;
  min-width: 0;
  max-width: 100%;
  margin-left: auto;
}

@media (max-width: 640px) {
  .u-toolbar {
    padding-inline: 14px;
  }

  .u-toolbar__end {
    margin-left: 0;
  }

  .u-toolbar[role='toolbar'] > :slotted(*) {
    flex: 1 1 100%;
    min-width: 0;
  }
}
</style>
