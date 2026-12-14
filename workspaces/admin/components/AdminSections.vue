<template>
  <div v-if="options.length > 1" class="admin-sections">
    <Select
      :modelValue="modelValue"
      :aria-label="label"
      :options="options"
      optionLabel="label"
      optionValue="value"
      @update:modelValue="$emit('update:modelValue', $event)"
    />
    <div role="group" :aria-label="label">
      <button
        v-for="option in options"
        :key="option.value"
        type="button"
        :aria-pressed="modelValue === option.value"
        @click="$emit('update:modelValue', option.value)"
      >
        {{ option.label }}
      </button>
    </div>
  </div>
</template>

<script setup lang="ts">
defineProps<{ label: string; modelValue: string; options: { label: string; value: string }[] }>()
defineEmits<{ 'update:modelValue': [value: string] }>()
</script>

<style scoped>
.admin-sections {
  container: sections / inline-size;
  margin-bottom: var(--ui-space-4);
}
[role='group'] {
  display: flex;
  flex-wrap: wrap;
  border-bottom: 1px solid var(--surface-border);
}
button {
  background: transparent;
  cursor: pointer;
  font: inherit;
  font-weight: 700;
  padding: var(--ui-space-3) var(--ui-space-4);
  border: none;
  border-bottom: 2px solid transparent;
  color: var(--text-color-secondary);
}
button:hover {
  color: var(--text-color);
}
button[aria-pressed='true'] {
  border-color: var(--primary-color);
  color: var(--primary-color);
}
.admin-sections :deep(.p-select) {
  display: none;
}
@container sections (max-width: 46rem) {
  [role='group'] {
    display: none;
  }
  .admin-sections :deep(.p-select) {
    display: flex;
    width: 100%;
  }
}
</style>
