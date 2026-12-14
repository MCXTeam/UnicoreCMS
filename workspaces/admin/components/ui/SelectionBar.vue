<template>
  <Transition name="u-collapse">
    <div v-if="count > 0" class="u-selection">
      <div class="u-selection__inner">
        <div class="u-selection__row">
          <span class="u-selection__count">{{ count }}</span>
          <slot />
          <button type="button" class="u-selection__clear" :aria-label="clearLabel" @click="emit('clear')">
            <i class="pi pi-times" aria-hidden="true" />
          </button>
        </div>
      </div>
    </div>
  </Transition>
</template>

<script setup lang="ts">
defineProps<{ count: number; clearLabel?: string }>()

const emit = defineEmits<{ clear: [] }>()

defineSlots<{ default?: () => unknown }>()
</script>

<style scoped>
.u-selection {
  display: grid;
  grid-template-rows: 1fr;
  background: var(--u-accent-soft);
  border-bottom: 1px solid var(--u-line);
}

.u-selection__inner {
  min-height: 0;
}

.u-selection__row {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 8px;
  padding: 8px 18px;
  color: var(--u-accent-text);
  font-size: var(--u-t-sm);
  font-weight: 600;
}

.u-selection__count {
  min-width: var(--u-h-xs);
  height: var(--u-h-xs);
  padding: 0 7px;
  display: inline-grid;
  place-items: center;
  border-radius: var(--u-r-tag);
  background: var(--u-accent);
  color: var(--u-accent-ink);
  font-variant-numeric: tabular-nums;
}

.u-selection__clear {
  display: grid;
  place-items: center;
  width: 28px;
  height: 28px;
  margin-left: auto;
  border: 0;
  border-radius: var(--u-r-inner);
  background: none;
  color: var(--u-accent-text);
  cursor: pointer;
  transition: background var(--u-dur) var(--u-ease);
}

.u-selection__clear:hover {
  background: var(--u-accent-soft-hover);
}

@media (max-width: 640px) {
  .u-selection__row {
    padding-inline: 14px;
  }
}
</style>
