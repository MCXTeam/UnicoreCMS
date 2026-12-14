<template>
  <div class="votes">
    <UPageHeader :title="t('admin.votes_title')" :count="rewards.loaded ? rewards.items.length : undefined">
      <template #actions>
        <UCan :perm="VOTE_PERMISSIONS.create">
          <Button :label="t('admin.create')" icon="pi pi-plus" @click="openDialog()" />
        </UCan>
      </template>
    </UPageHeader>

    <UPanel flush>
      <UToolbar>
        <USearch v-model="rewards.search" />
      </UToolbar>
      <DataTable :value="rewards.rows" :loading="rewards.loading" dataKey="id">
        <template #empty>
          <UEmpty icon="pi pi-star" :title="t('common.no_results')" />
        </template>
        <Column field="id" header="ID" sortable>
          <template #body="{ data }"
            ><span class="u-num u-muted">{{ data.id }}</span></template
          >
        </Column>
        <Column field="place" :header="t('admin.place')" sortable>
          <template #body="{ data }"
            ><span class="u-num">{{ data.place }}</span></template
          >
        </Column>
        <Column field="bonus" :header="t('admin.bonus')" sortable>
          <template #body="{ data }"
            ><strong class="u-num">{{ money(data.bonus, 'real') }}</strong></template
          >
        </Column>
        <Column headerStyle="width: 1%">
          <template #body="{ data }"><URowActions :actions="actionsFor(data)" :moreLabel="t('admin.more_actions')" /></template>
        </Column>
      </DataTable>
    </UPanel>

    <MoneyVoteDialog v-model:visible="dialog" :gift="current" :saving="rewards.saving" @save="submit" />
  </div>
</template>

<script setup lang="ts">
import type { RowAction } from '~/components/ui/RowActions.vue'
import { VOTE_GIFTS_ENDPOINT, VOTE_PERMISSIONS } from '~/constants/money'
import type { VoteGiftDraft, VoteGiftRow } from '~/types/money'

const { t } = useI18n()
const { money } = useFormat()

useHead({ title: computed(() => t('admin.votes_title')) })

const rewards = reactive(useMoneyRewards<VoteGiftRow>(VOTE_GIFTS_ENDPOINT, { searchFields: ['id', 'place', 'bonus'] }))
const current = ref<VoteGiftRow | null>(null)
const dialog = ref(false)

function actionsFor(gift: VoteGiftRow): RowAction[] {
  return [
    {
      key: 'edit',
      inline: true,
      label: t('admin.edit'),
      icon: 'pi pi-pencil',
      perm: VOTE_PERMISSIONS.update,
      command: () => openDialog(gift),
    },
    {
      key: 'delete',
      label: t('admin.delete'),
      icon: 'pi pi-trash',
      danger: true,
      perm: VOTE_PERMISSIONS.delete,
      command: () => rewards.remove(gift),
    },
  ]
}

function openDialog(gift: VoteGiftRow | null = null) {
  current.value = gift
  dialog.value = true
}

async function submit(draft: VoteGiftDraft) {
  if (!(await rewards.save(draft))) return
  dialog.value = false
  await rewards.load()
}

onMounted(rewards.load)
</script>

<style scoped>
.votes {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

</style>
