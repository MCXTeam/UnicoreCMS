<template>
  <MultiSelect v-model="model" :options="options" optionLabel="name" display="chip" filter appendTo="body">
    <template #option="{ option }">
      <span class="store-picker__option">
        <IconAvatar :path="option.icon" />
        <span>{{ option.name }} (#{{ option.id }})</span>
      </span>
    </template>
  </MultiSelect>
</template>

<script setup lang="ts">
import type { StoreServer } from '~/types/store'

defineProps<{ options: StoreServer[] }>()
const model = defineModel<StoreServer[] | null>({ default: () => [] })
</script>

<style scoped>
.store-picker__option {
  display: inline-flex;
  align-items: center;
  gap: 8px;
}
</style>
