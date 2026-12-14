<template>
  <div class="email">
    <UPageHeader :title="t('admin.email_title')" :count="list.loaded.value ? list.items.value.length : undefined">
      <template #actions>
        <UCan perm="panel.email.test">
          <Button :label="t('admin.email_test')" icon="pi pi-send" @click="testOpen = true" />
        </UCan>
      </template>
    </UPageHeader>

    <UPanel flush>
      <DataTable :value="list.items.value" :loading="list.loading.value" dataKey="id">
        <template #empty>
          <UEmpty icon="pi pi-envelope" :title="t('common.no_results')" />
        </template>
        <Column field="title" :header="t('admin.heading')" sortable />
        <Column headerStyle="width: 1%">
          <template #body="{ data }">
            <URowActions :actions="actionsFor(data)" :moreLabel="t('admin.more_actions')" />
          </template>
        </Column>
      </DataTable>
    </UPanel>

    <EmailEditDialog ref="editor" @saved="list.load()" />
    <EmailTestDialog v-model:visible="testOpen" />
  </div>
</template>

<script setup lang="ts">
import type { RowAction } from '~/components/ui/RowActions.vue'
import type { EmailRow } from '~/types/content'

const { t } = useI18n()

useHead({ title: computed(() => t('admin.menu_email')) })

const list = useRemoteList<EmailRow>('/admin/email')
const testOpen = ref(false)
const editor = ref<{ open: (row: EmailRow) => Promise<void> }>()

const actionsFor = (row: EmailRow): RowAction[] => [
  {
    key: 'edit',
    inline: true,
    label: t('admin.edit'),
    icon: 'pi pi-pencil',
    perm: 'panel.email.update',
    command: () => editor.value?.open(row),
  },
]

onMounted(list.load)
</script>

<style scoped>
.email {
  display: flex;
  flex-direction: column;
  gap: 20px;
}
</style>
