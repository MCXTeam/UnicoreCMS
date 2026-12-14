<template>
  <IconField class="u-search" :class="{ 'is-fluid': fluid }">
    <InputIcon class="pi pi-search" />
    <InputText
      v-model="model"
      :id="inputId"
      :placeholder="label"
      :aria-label="label"
      :disabled="disabled"
      type="search"
      autocomplete="off"
      @keydown.enter="emit('submit')"
    />
  </IconField>
</template>

<script setup lang="ts">
const props = withDefaults(defineProps<{ placeholder?: string; inputId?: string; disabled?: boolean; fluid?: boolean }>(), {
  placeholder: undefined,
  inputId: undefined,
})

const emit = defineEmits<{ submit: [] }>()
const model = defineModel<string | null>({ default: '' })

const { t } = useI18n()

const label = computed(() => props.placeholder ?? t('admin.search'))
</script>

<style scoped>
.u-search {
  flex: 0 1 320px;
  min-width: 0;
}

.u-search.is-fluid {
  flex: 1 1 auto;
}

.u-search :deep(.p-inputtext) {
  width: 100%;
}

.u-search :deep(input[type='search']::-webkit-search-cancel-button) {
  display: none;
}
</style>
