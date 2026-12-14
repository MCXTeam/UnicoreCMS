<template>
  <div class="u-collapse" :class="{ 'is-open': open }">
    <div class="u-collapse__head">
      <button type="button" class="u-collapse__toggle" :aria-expanded="open" :aria-controls="bodyId" @click="toggle">
        <i class="pi pi-chevron-right" aria-hidden="true" />
        <span class="u-collapse__title"
          ><slot name="title">{{ title }}</slot></span
        >
        <span v-if="meta" class="u-collapse__meta" data-no-stretch>{{ meta }}</span>
      </button>
      <div v-if="$slots.end" class="u-collapse__end"><slot name="end" /></div>
    </div>
    <Transition name="u-collapse">
      <div v-show="open" :id="bodyId" class="u-collapse__body">
        <div class="u-collapse__inner">
          <slot />
        </div>
      </div>
    </Transition>
  </div>
</template>

<script setup lang="ts">
const props = withDefaults(
  defineProps<{
    title?: string
    meta?: string
    modelValue?: boolean
    defaultOpen?: boolean
  }>(),
  { title: undefined, meta: undefined, modelValue: undefined, defaultOpen: false },
)

const emit = defineEmits<{ 'update:modelValue': [value: boolean] }>()

defineSlots<{ default?: () => unknown; title?: () => unknown; end?: () => unknown }>()

const bodyId = useId()
const local = ref(props.defaultOpen)
const open = computed(() => props.modelValue ?? local.value)

function toggle() {
  local.value = !open.value
  emit('update:modelValue', local.value)
}
</script>

<style scoped>
.u-collapse {
  border: 1px solid var(--u-line);
  border-radius: var(--u-r-control);
  background: var(--u-input);
}

.u-collapse__head {
  display: flex;
  align-items: center;
  border-radius: var(--u-r-control);
  transition: background var(--u-dur-fast) var(--u-ease);
}

.u-collapse__head:hover {
  background: var(--u-panel-hover);
}

.u-collapse__toggle {
  display: flex;
  flex: 1;
  align-items: center;
  gap: 10px;
  min-width: 0;
  height: 40px;
  padding: 0 12px;
  border: 0;
  border-radius: var(--u-r-control);
  background: none;
  color: var(--u-ink);
  font: 550 var(--u-t-sm) / 1 var(--u-font);
  text-align: left;
  cursor: pointer;
}

.u-collapse__toggle i {
  font-size: 11px;
  color: var(--u-ink-2);
  transition: transform var(--u-dur-fast) var(--u-ease);
}

.u-collapse.is-open .u-collapse__toggle i {
  transform: rotate(90deg);
}

.u-collapse__title {
  min-width: 0;
  overflow-wrap: anywhere;
}

.u-collapse__meta {
  flex: none;
  margin-left: auto;
  color: var(--u-ink-2);
  font-size: var(--u-t-xs);
  font-weight: 400;
}

.u-collapse__end {
  display: flex;
  flex: none;
  align-items: center;
  gap: 8px;
  padding-right: 12px;
}

.u-collapse__body {
  display: grid;
  grid-template-rows: 1fr;
}

.u-collapse__inner {
  min-height: 0;
  padding: 0 12px 12px;
}
</style>
