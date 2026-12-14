<template>
  <div ref="band" class="u-metric-band" role="tablist" aria-orientation="horizontal" @keydown="onKeydown">
    <slot />
  </div>
</template>

<script setup lang="ts">
defineSlots<{ default?: () => unknown }>()

const band = ref<HTMLElement>()

const tabs = () => Array.from(band.value?.querySelectorAll<HTMLElement>('[role="tab"]') ?? [])

const FOCUS_TARGET: Record<string, (index: number, total: number) => number> = {
  ArrowRight: (index, total) => (index + 1) % total,
  ArrowLeft: (index, total) => (index - 1 + total) % total,
  Home: () => 0,
  End: (_, total) => total - 1,
}

function onKeydown(event: KeyboardEvent) {
  const resolve = FOCUS_TARGET[event.key]
  if (!resolve) return
  const items = tabs()
  const current = items.indexOf(document.activeElement as HTMLElement)
  if (current < 0) return
  event.preventDefault()
  const next = items[resolve(current, items.length)]
  next?.focus()
  next?.click()
}

onMounted(() => {
  const items = tabs()
  if (items.length && !items.some((item) => item.tabIndex === 0)) items[0].tabIndex = 0
})
</script>

<style scoped>
.u-metric-band {
  position: relative;
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  border-bottom: 1px solid var(--u-line);
}

@media (max-width: 1100px) {
  .u-metric-band {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }

  .u-metric-band :deep(.u-metric:nth-child(2n)) {
    border-right: 0;
  }

  .u-metric-band :deep(.u-metric:nth-child(-n + 2)) {
    border-bottom: 1px solid var(--u-line);
  }
}
</style>
