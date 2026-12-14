<template>
  <div class="pages">
    <UPageHeader :title="t('admin.pages_title')" :count="list.loaded.value ? list.items.value.length : undefined">
      <template #actions>
        <UCan perm="panel.pages.create">
          <Button :label="t('admin.create')" icon="pi pi-plus" @click="editor?.open()" />
        </UCan>
      </template>
    </UPageHeader>

    <UPanel flush>
      <UToolbar>
        <USearch v-model="search" />
      </UToolbar>
      <DataTable :value="visiblePages" :loading="list.loading.value" :rows="DEFAULT_ROWS" paginator dataKey="id">
        <template #empty>
          <UEmpty icon="pi pi-file" :title="t('common.no_results')" />
        </template>
        <Column field="id" header="ID" sortable>
          <template #body="{ data }"
            ><span class="u-num u-muted">{{ data.id }}</span></template
          >
        </Column>
        <Column field="title" :header="t('admin.heading')" sortable>
          <template #body="{ data }"
            ><span class="pages__name">{{ data.title }}</span></template
          >
        </Column>
        <Column field="path" :header="t('admin.path')" sortable>
          <template #body="{ data }"
            ><span class="u-mono u-muted">{{ data.path }}</span></template
          >
        </Column>
        <Column headerStyle="width: 1%">
          <template #body="{ data }">
            <URowActions :actions="actionsFor(data)" :moreLabel="t('admin.more_actions')" />
          </template>
        </Column>
      </DataTable>
    </UPanel>

    <PagesDialog ref="editor" @saved="list.load()" />
  </div>
</template>

<script setup lang="ts">
import type { RowAction } from '~/components/ui/RowActions.vue'
import { DEFAULT_ROWS } from '~/constants/table'
import type { PageRow } from '~/types/content'

const { t } = useI18n()

useHead({ title: computed(() => t('admin.menu_pages')) })

const list = useRemoteList<PageRow>('/pages')
const search = ref('')
const editor = ref<{ open: (row?: PageRow | null) => Promise<void> }>()

const visiblePages = computed(() => {
  const needle = search.value.trim().toLowerCase()
  const pages = list.items.value
  return needle
    ? pages.filter((page) => [page.title, page.path, String(page.id)].some((field) => field.toLowerCase().includes(needle)))
    : pages
})

const actionsFor = (page: PageRow): RowAction[] => [
  {
    key: 'edit',
    inline: true,
    label: t('admin.edit'),
    icon: 'pi pi-pencil',
    perm: 'panel.pages.update',
    command: () => editor.value?.open(page),
  },
  {
    key: 'delete',
    label: t('admin.delete'),
    icon: 'pi pi-trash',
    danger: true,
    perm: 'panel.pages.delete',
    allowed: !page.is_rules,
    command: () => remove(page),
  },
]

const { remove } = useBulkRemoval<PageRow>({ url: '/pages', reload: () => list.load(), removedKey: 'admin.page_deleted' })

onMounted(list.load)
</script>

<style scoped>
.pages {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.pages__name {
  font-weight: 550;
}
</style>
