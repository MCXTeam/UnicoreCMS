<template>
  <div class="extensions-identity">
    <span class="extensions-identity__name">{{ name }}</span>
    <span class="extensions-identity__meta u-mono u-muted">{{ meta }}</span>
    <span v-if="text" class="extensions-identity__text u-muted">{{ text }}</span>
  </div>
</template>

<script setup lang="ts">
defineProps<{ name: string; meta: string; text?: string }>()
</script>

<style scoped>
.extensions-identity {
  display: flex;
  flex-direction: column;
  gap: 2px;
  min-width: 0;
  max-width: 560px;
}

.extensions-identity__name {
  font-weight: 600;
}

.extensions-identity__meta {
  font-size: var(--u-t-xs);
}

.extensions-identity__text {
  margin-top: 4px;
  font-size: var(--u-t-sm);
  line-height: 1.45;
  overflow-wrap: anywhere;
}
</style>
