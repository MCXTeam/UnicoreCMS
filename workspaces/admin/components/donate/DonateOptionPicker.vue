<template>
  <MultiSelect v-model="model" :options="options" optionLabel="name" dataKey="id" display="chip" filter appendTo="body" />
</template>

<script setup lang="ts" generic="T extends { id: string | number; name: string | null }">
defineProps<{ options: T[] }>()
const model = defineModel<T[]>({ default: () => [] })
</script>
