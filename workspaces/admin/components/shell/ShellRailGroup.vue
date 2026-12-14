<template>
  <section class="rail-group">
    <button
      v-if="label"
      type="button"
      class="rail-group__head"
      :aria-expanded="open"
      :aria-controls="bodyId"
      @click="emit('toggle')"
    >
      {{ label }}
      <i class="pi pi-chevron-down" :class="{ 'is-closed': !open }" aria-hidden="true" />
    </button>
    <Transition name="u-collapse">
      <div v-show="open" :id="bodyId" class="rail-group__body">
        <div class="rail-group__items">
          <slot />
        </div>
      </div>
    </Transition>
  </section>
</template>

<script setup lang="ts">
defineProps<{ label?: string; open: boolean }>()

const emit = defineEmits<{ toggle: [] }>()

const bodyId = useId()
</script>

<style scoped>
.rail-group + .rail-group {
  margin-top: 8px;
}

.rail-group__head {
  display: flex;
  align-items: center;
  width: calc(100% - 16px);
  height: 28px;
  padding: 0 10px;
  border: 0;
  border-radius: 6px;
  background: none;
  color: var(--u-shell-mute);
  font: 600 var(--u-t-xs) / 1 var(--u-font);
  cursor: pointer;
  transition: color var(--u-dur) var(--u-ease);
}

.rail-group__head:hover {
  color: var(--u-shell-ink);
}

.rail-group__head i {
  margin-left: auto;
  font-size: 10px;
  transition: transform var(--u-dur) var(--u-ease);
}

.rail-group__head i.is-closed {
  transform: rotate(-90deg);
}

.rail-group__body {
  display: grid;
  grid-template-rows: 1fr;
}

.rail-group__items {
  min-height: 0;
  display: flex;
  flex-direction: column;
  gap: 1px;
  padding-block: 2px;
}
</style>
