<template>
  <div class="gifts">
    <UPageHeader :title="t('admin.menu_gifts')" :count="loaded ? items.length : undefined">
      <template #actions>
        <UCan perm="panel.gifts.create">
          <Button :label="t('admin.create')" icon="pi pi-plus" @click="editor?.open()" />
        </UCan>
      </template>
    </UPageHeader>

    <UPanel flush>
      <UToolbar>
        <USearch v-model="search" />
      </UToolbar>
      <USelectionBar v-if="canDeleteMany" :count="selected.length" :clearLabel="t('admin.clear_selection')" @clear="selected = []">
        <Button :label="t('admin.delete')" icon="pi pi-trash" severity="danger" text size="small" @click="removal.removeMany" />
      </USelectionBar>
      <DataTable
        v-model:selection="selected"
        :value="visibleGifts"
        paginator
        :rows="DEFAULT_ROWS"
        :rowsPerPageOptions="ROWS_PER_PAGE_OPTIONS"
        :loading="loading"
        dataKey="id"
      >
        <template #empty>
          <UEmpty icon="pi pi-gift" :title="t('common.no_results')" />
        </template>
        <Column v-if="canDeleteMany" selectionMode="multiple" headerStyle="width: 44px" />
        <Column field="id" header="ID" sortable headerStyle="width: 120px">
          <template #body="{ data }"
            ><span class="u-num u-muted">{{ data.id }}</span></template
          >
        </Column>
        <Column field="promocode" :header="t('admin.promocode')" sortable>
          <template #body="{ data }"
            ><strong class="gifts__code u-mono">{{ data.promocode }}</strong></template
          >
        </Column>
        <Column field="issued_by" :header="t('admin.gift_source')" sortable>
          <template #body="{ data }">{{ sourceOf(data) }}</template>
        </Column>
        <Column field="type" :header="t('admin.type')" sortable>
          <template #body="{ data }">{{ typeLabel(data.type) }}</template>
        </Column>
        <Column field="activations" :header="t('admin.uses')" sortable>
          <template #body="{ data }">
            <Button v-if="data.activations" :label="usesOf(data)" text size="small" class="u-num" @click="openStats(data)" />
            <span v-else class="u-num">{{ usesOf(data) }}</span>
          </template>
        </Column>
        <Column field="expires" :header="t('admin.active_until')" sortable>
          <template #body="{ data }"
            ><span class="u-num">{{ data.expires ? dateTime(data.expires) : UNLIMITED }}</span></template
          >
        </Column>
        <Column headerStyle="width: 1%">
          <template #body="{ data }">
            <URowActions :actions="actionsFor(data)" :moreLabel="t('admin.more_actions')" />
          </template>
        </Column>
      </DataTable>
    </UPanel>

    <StoreGiftDialog ref="editor" :references="references" @saved="load" />
    <StoreGiftStatsDialog v-model:visible="statsOpen" :gift="statsGift" />
  </div>
</template>

<script setup lang="ts">
import type { RowAction } from '~/components/ui/RowActions.vue'
import { GIFT_TYPES, UNLIMITED } from '~/constants/gifts'
import { DEFAULT_ROWS, ROWS_PER_PAGE_OPTIONS } from '~/constants/table'
import type { GiftRow, GiftType } from '~/types/gifts'

const { t } = useI18n()
const { dateTime } = useFormat()
const { can } = usePermissions()

useHead({ title: computed(() => t('admin.menu_gifts')) })

const { items, loading, loaded, load } = useGifts()
const { references, load: loadReferences } = useGiftReferences()

const search = ref('')
const selected = useSelection<GiftRow>(items)
const editor = ref<{ open: (row?: GiftRow | null) => Promise<void> }>()
const statsOpen = ref(false)
const statsGift = ref<GiftRow | null>(null)

const canDeleteMany = computed(() => can('panel.gifts.delete.many'))

const removal = useBulkRemoval({
  url: '/cabinet/gifts',
  selected,
  reload: load,
  removedKey: 'admin.gift_deleted',
  removedManyKey: 'admin.gifts_deleted',
})

const sourceOf = (gift: GiftRow) => (gift.issued_by ? `${t('admin.gift_source_player')} ${gift.issued_by}` : t('admin.gift_source_panel'))
const typeLabel = (type: GiftType) => t(GIFT_TYPES.find((entry) => entry.value === type)?.label ?? type)
const usesOf = (gift: GiftRow) => `${gift.activations}/${gift.max_activations || UNLIMITED}`

const visibleGifts = computed(() => {
  const query = search.value.trim().toLowerCase()
  if (!query) return items.value
  return items.value.filter((gift) =>
    [gift.id, gift.promocode, gift.issued_by, typeLabel(gift.type)].some((value) =>
      String(value ?? '')
        .toLowerCase()
        .includes(query),
    ),
  )
})

function actionsFor(gift: GiftRow): RowAction[] {
  return [
    {
      key: 'edit',
      inline: true,
      label: t('admin.edit'),
      icon: 'pi pi-pencil',
      perm: 'panel.gifts.update',
      command: () => editor.value?.open(gift),
    },
    {
      key: 'delete',
      label: t('admin.delete'),
      icon: 'pi pi-trash',
      danger: true,
      perm: 'panel.gifts.delete',
      command: () => removal.remove(gift),
    },
  ]
}

function openStats(gift: GiftRow) {
  statsGift.value = gift
  statsOpen.value = true
}

onMounted(() => Promise.all([load(), loadReferences()]))
</script>

<style scoped>
.gifts {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.gifts__code {
  color: var(--u-ink);
  font-weight: 600;
}
</style>
