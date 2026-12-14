<template>
  <AutoComplete v-model="model" multiple :suggestions="suggestions" optionLabel="name" appendTo="body" @complete="search">
    <template #option="{ option }">
      <span class="store-picker__option">
        <IconAvatar :path="option.icon" />
        <span>{{ option.name }} (#{{ option.id }})</span>
      </span>
    </template>
  </AutoComplete>
</template>

<script setup lang="ts">
import type { AutoCompleteCompleteEvent } from 'primevue/autocomplete'
import type { StoreEntity } from '~/types/store'

const model = defineModel<StoreEntity[] | null>({ default: () => [] })

const { $api } = useNuxtApp()
const notify = useNotify()
const suggestions = ref<StoreEntity[]>([])

async function search(event: AutoCompleteCompleteEvent) {
  try {
    const { data } = await $api.get('/store/categories', { params: { search: event.query.trim() } })
    suggestions.value = data.data
  } catch (error) {
    notify.error(error)
  }
}
</script>

<style scoped>
.store-picker__option {
  display: inline-flex;
  align-items: center;
  gap: 8px;
}
</style>
