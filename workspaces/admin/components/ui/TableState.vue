<template>
  <div v-if="pending" class="u-table-state" aria-busy="true" />
  <UEmpty
    v-else-if="failed"
    tone="danger"
    icon="pi pi-exclamation-circle"
    :title="t('admin.state_load_failed')"
    :text="t('admin.state_load_failed_hint')"
  >
    <template #actions>
      <Button :label="t('admin.retry')" icon="pi pi-refresh" severity="secondary" outlined size="small" @click="emit('retry')" />
    </template>
  </UEmpty>
  <UEmpty
    v-else-if="searched"
    icon="pi pi-search"
    :title="t('admin.state_search_empty', { query: searched })"
    :text="t('admin.state_search_empty_hint')"
  >
    <template #actions>
      <Button :label="t('admin.state_search_reset')" icon="pi pi-times" severity="secondary" outlined size="small" @click="emit('reset')" />
    </template>
  </UEmpty>
  <UEmpty v-else :icon="icon" :title="title ?? t('common.no_results')" :text="text" />
</template>

<script setup lang="ts">
const props = withDefaults(
  defineProps<{
    loading?: boolean
    loaded?: boolean
    failed?: boolean
    query?: string | null
    icon?: string
    title?: string
    text?: string
  }>(),
  {
    loaded: true,
  },
)

const emit = defineEmits<{ retry: []; reset: [] }>()

const { t } = useI18n()

const pending = computed(() => !props.failed && !props.loaded)
const searched = computed(() => props.query?.trim() ?? '')
</script>

<style scoped>
.u-table-state {
  min-height: 160px;
}
</style>
