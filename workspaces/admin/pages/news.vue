<template>
  <div class="news">
    <UPageHeader :title="t('admin.news_title')" :count="table.loaded.value ? table.total.value : undefined">
      <template #actions>
        <UCan perm="panel.news.create">
          <Button :label="t('admin.create')" icon="pi pi-plus" @click="editor?.open()" />
        </UCan>
      </template>
    </UPageHeader>

    <UPanel flush>
      <UToolbar>
        <USearch v-model="table.search.value" @submit="table.applySearch()" />
      </UToolbar>
      <USelectionBar v-if="canDeleteMany" :count="selected.length" :clearLabel="t('admin.clear_selection')" @clear="selected = []">
        <Button :label="t('admin.delete')" icon="pi pi-trash" severity="danger" text size="small" @click="removeMany" />
      </USelectionBar>
      <DataTable v-model:selection="selected" v-bind="table.bindings.value" dataKey="id">
        <template #empty>
          <UEmpty icon="pi pi-megaphone" :title="t('common.no_results')" />
        </template>
        <Column v-if="canDeleteMany" selectionMode="multiple" headerStyle="width: 44px" />
        <Column field="id" header="ID" sortable>
          <template #body="{ data }"
            ><span class="u-num u-muted">{{ data.id }}</span></template
          >
        </Column>
        <Column field="title" :header="t('admin.name')" sortable>
          <template #body="{ data }">
            <div class="news__title">
              <span class="news__name">{{ data.title }}</span>
              <UPill v-if="data.hidden" tone="wait" :label="t('admin.news_hidden_tag')" />
            </div>
          </template>
        </Column>
        <Column field="created" :header="t('admin.created_date')" sortable>
          <template #body="{ data }"
            ><span class="u-num">{{ dateTime(data.created) }}</span></template
          >
        </Column>
        <Column headerStyle="width: 1%">
          <template #body="{ data }">
            <URowActions :actions="actionsFor(data)" :moreLabel="t('admin.more_actions')" />
          </template>
        </Column>
      </DataTable>
    </UPanel>

    <NewsDialog ref="editor" :targets="targets" @saved="table.load()" />
    <NewsImageDialog v-model:visible="imageOpen" :news="active" @changed="table.load()" />
    <NewsPublishDialog v-model:visible="publishOpen" :news="active" :targets="targets" />
  </div>
</template>

<script setup lang="ts">
import { NEWS_PANEL_SCOPE } from 'unicore-common/news'
import type { RowAction } from '~/components/ui/RowActions.vue'
import type { NewsRow, PublishTarget } from '~/types/content'

const { t } = useI18n()
const { $api } = useNuxtApp()
const { dateTime } = useFormat()
const { canDeleteMany, canPublish } = useAccess({ canDeleteMany: 'panel.news.delete.many', canPublish: 'panel.news.publish' })

useHead({ title: computed(() => t('admin.menu_news')) })

const table = useLazyTable<NewsRow>({ url: '/news', params: () => ({ scope: NEWS_PANEL_SCOPE }) })
const editor = ref<{ open: (row?: NewsRow | null) => Promise<void> }>()
const targets = ref<PublishTarget[]>([])
const selected = useSelection<NewsRow>(table.items)
const active = ref<NewsRow | null>(null)
const imageOpen = ref(false)
const publishOpen = ref(false)

function actionsFor(news: NewsRow): RowAction[] {
  return [
    {
      key: 'edit',
      inline: true,
      label: t('admin.edit'),
      icon: 'pi pi-pencil',
      perm: 'panel.news.update',
      command: () => editor.value?.open(news),
    },
    {
      key: 'publish',
      inline: true,
      label: t('admin.publish_dialog'),
      icon: 'pi pi-send',
      allowed: canPublish.value && targets.value.length > 0,
      command: () => openFor(news, publishOpen),
    },
    {
      key: 'image',
      label: t('admin.news_image'),
      icon: 'pi pi-images',
      perm: 'panel.news.update',
      command: () => openFor(news, imageOpen),
    },
    {
      key: 'delete',
      label: t('admin.delete'),
      icon: 'pi pi-trash',
      danger: true,
      perm: 'panel.news.delete',
      allowed: !news.important,
      command: () => remove(news),
    },
  ]
}

function openFor(news: NewsRow, dialog: Ref<boolean>) {
  active.value = news
  dialog.value = true
}

const { remove, removeMany } = useBulkRemoval({
  url: '/news',
  selected,
  reload: () => table.load(),
  removedKey: 'admin.news_deleted',
  removedManyKey: 'admin.news_many_deleted',
})

async function loadTargets() {
  if (!canPublish.value) return
  targets.value = await $api
    .get('/news/publish/targets', { silent: true })
    .then((response) => response.data)
    .catch(() => [])
}

onMounted(() => Promise.all([table.load(), loadTargets()]))
</script>

<style scoped>
.news {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.news__title {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 8px;
}

.news__name {
  font-weight: 550;
}
</style>
