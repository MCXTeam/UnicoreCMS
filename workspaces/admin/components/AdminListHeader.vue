<template>
  <div class="admin-heading">
    <h1>{{ title }}</h1>
    <div class="admin-actions"><slot /></div>
  </div>
  <IconField v-if="$slots.search" class="admin-list-search">
    <InputIcon class="pi pi-search" aria-hidden="true" />
    <slot name="search" />
  </IconField>
</template>

<script setup lang="ts">
defineProps<{ title: string }>()
</script>

<style scoped>
.admin-actions:not(:has(> *)) {
  display: none;
}
.admin-list-search {
  display: block;
  width: min(100%, 24rem);
}
.admin-list-search :deep(input) {
  width: 100%;
}
</style>
