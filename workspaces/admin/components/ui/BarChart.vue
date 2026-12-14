<template>
  <div ref="host" class="u-chart">
    <svg
      class="u-chart__svg"
      role="img"
      :aria-label="label"
      :viewBox="`0 0 ${width} ${height}`"
      :height="height"
    >
      <g v-for="tick in axis.ticks" :key="tick">
        <line class="u-chart__grid" :x1="PLOT_LEFT" :x2="width" :y1="yOf(tick)" :y2="yOf(tick)" />
        <text class="u-chart__axis" :x="PLOT_LEFT - 8" :y="yOf(tick) + 4" text-anchor="end">{{ render(tick, true) }}</text>
      </g>
      <g v-for="(value, index) in values" :key="index" class="u-chart__group">
        <rect
          class="u-chart__bar"
          :class="{ 'is-last': highlightLast && index === values.length - 1 }"
          rx="5"
          :style="{
            x: `${barX(index)}px`,
            y: `${yOf(value)}px`,
            width: `${barWidth}px`,
            height: `${barHeight(value)}px`,
          }"
        />
        <text
          class="u-chart__value"
          text-anchor="middle"
          :style="{ transform: `translate(${barX(index) + barWidth / 2}px, ${yOf(value) - 6}px)` }"
        >
          {{ render(value, compact) }}
        </text>
        <text class="u-chart__axis" :x="barX(index) + barWidth / 2" :y="height - 6" text-anchor="middle">
          {{ labels[index] }}
        </text>
      </g>
    </svg>
  </div>
</template>

<script setup lang="ts">
const PLOT_LEFT = 44
const PLOT_TOP = 18
const PLOT_BOTTOM = 24
const MAX_BAR = 44
const COMPACT_SLOT = 64
const DEFAULT_WIDTH = 800

const props = withDefaults(
  defineProps<{
    labels: string[]
    values: number[]
    format?: (value: number, short: boolean) => string
    highlightLast?: boolean
    height?: number
    label?: string
  }>(),
  { highlightLast: true, height: 200, format: undefined, label: undefined },
)

const host = ref<HTMLElement>()
const width = ref(DEFAULT_WIDTH)

useResizeObserver(host, (entries) => {
  const measured = entries[0]?.contentRect.width
  if (measured) width.value = measured
})

const axis = computed(() => niceAxis(Math.max(0, ...props.values)))
const plotHeight = computed(() => props.height - PLOT_TOP - PLOT_BOTTOM)
const slot = computed(() => (width.value - PLOT_LEFT) / Math.max(1, props.values.length))
const barWidth = computed(() => Math.min(MAX_BAR, slot.value * 0.56))
const compact = computed(() => slot.value < COMPACT_SLOT)

const render = (value: number, short: boolean) =>
  props.format ? props.format(value, short) : short ? formatCompact(value) : formatInteger(value)

const barHeight = (value: number) => (plotHeight.value * value) / axis.value.max
const yOf = (value: number) => PLOT_TOP + plotHeight.value - barHeight(value)
const barX = (index: number) => PLOT_LEFT + slot.value * index + (slot.value - barWidth.value) / 2
</script>

<style scoped>
.u-chart {
  padding: 16px 18px 12px;
}

.u-chart__svg {
  display: block;
  width: 100%;
  overflow: visible;
}

.u-chart__grid {
  stroke: var(--u-line);
  stroke-width: 1;
  shape-rendering: crispEdges;
}

.u-chart__axis {
  fill: var(--u-ink-2);
  font: 500 11px var(--u-font);
  font-variant-numeric: tabular-nums;
}

.u-chart__bar {
  fill: var(--u-accent-soft-hover);
  transition:
    fill var(--u-dur) var(--u-ease),
    y var(--u-dur-slow) var(--u-ease),
    height var(--u-dur-slow) var(--u-ease),
    x var(--u-dur-slow) var(--u-ease),
    width var(--u-dur-slow) var(--u-ease);
}

.u-chart__bar.is-last,
.u-chart__group:hover .u-chart__bar {
  fill: var(--u-accent-graphic);
}

.u-chart__value {
  fill: var(--u-ink);
  font: 600 11px var(--u-font);
  font-variant-numeric: tabular-nums;
  transition: transform var(--u-dur-slow) var(--u-ease);
}

@media (max-width: 640px) {
  .u-chart {
    padding: 12px 8px 8px;
  }
}
</style>
