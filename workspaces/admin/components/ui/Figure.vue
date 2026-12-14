<template>
  <div class="u-figure">
    <div class="u-figure__label">{{ label }}</div>
    <div class="u-figure__value">{{ value }}</div>
    <div v-if="sub" class="u-figure__sub">{{ sub }}</div>
  </div>
</template>

<script setup lang="ts">
defineProps<{ label: string; value: string; sub?: string }>()
</script>

<style scoped>
.u-figure {
  min-width: 0;
  padding: 16px 18px 18px;
  border-right: 1px solid var(--u-line);
}

.u-figure:last-child {
  border-right: 0;
}

.u-figure__label,
.u-figure__sub {
  color: var(--u-ink-2);
  font-size: var(--u-t-sm);
}

.u-figure__value {
  margin-top: 6px;
  font-size: var(--u-t-3xl);
  line-height: 1.15;
  font-weight: 650;
  letter-spacing: var(--u-tracking-figure);
  font-variant-numeric: tabular-nums;
  white-space: nowrap;
}

.u-figure__sub {
  margin-top: 4px;
}
</style>
