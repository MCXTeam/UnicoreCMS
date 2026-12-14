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
      @input="schedule"
      @keydown.enter="submitNow"
    />
  </IconField>
</template>

<script setup lang="ts">
import { SEARCH_DEBOUNCE_MS } from '~/constants/search'

const props = withDefaults(defineProps<{ placeholder?: string; inputId?: string; disabled?: boolean; fluid?: boolean }>(), {
  placeholder: undefined,
  inputId: undefined,
})

const emit = defineEmits<{ search: []; submit: [] }>()
const model = defineModel<string | null>({ default: '' })

const { t } = useI18n()

const normalized = () => (model.value ?? '').trim()

let sent = normalized()
let typing = false

function emitSearch() {
  typing = false
  const value = normalized()
  if (value === sent) return
  sent = value
  emit('search')
}

const scheduleSearch = useDebounceFn(emitSearch, SEARCH_DEBOUNCE_MS)

function schedule() {
  typing = true
  scheduleSearch()
}

function submitNow() {
  emitSearch()
  emit('submit')
}

watch(model, () => {
  if (!typing) sent = normalized()
})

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
