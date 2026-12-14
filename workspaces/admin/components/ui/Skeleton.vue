<template>
  <span class="u-skeleton" aria-hidden="true" :style="{ width, height, borderRadius: radius }" />
</template>

<script setup lang="ts">
withDefaults(defineProps<{ width?: string; height?: string; radius?: string }>(), {
  width: '100%',
  height: '14px',
  radius: '6px',
})
</script>

<style scoped>
.u-skeleton {
  display: block;
  max-width: 100%;
  background: linear-gradient(90deg, var(--u-neutral-soft) 0 40%, var(--u-panel-hover) 50%, var(--u-neutral-soft) 60% 100%);
  background-size: 300% 100%;
  animation: u-shimmer 1.4s var(--u-ease) infinite;
}

@keyframes u-shimmer {
  from {
    background-position: 100% 0;
  }

  to {
    background-position: 0 0;
  }
}
</style>
