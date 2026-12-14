<template>
  <UPanel :title="t('admin.warehouse')" flush>
    <template #actions>
      <UsersEntitySelect
        class="users-warehouse__server"
        :modelValue="warehouse.server.value"
        :options="giveServers"
        :aria-label="t('cabinet.server')"
        @update:modelValue="warehouse.select"
      />
      <UCan perm="panel.users.give">
        <Button size="small" :label="t('admin.give_product')" icon="pi pi-box" severity="secondary" @click="open('product')" />
        <Button size="small" :label="t('admin.give_kit')" icon="pi pi-briefcase" severity="secondary" @click="open('kit')" />
      </UCan>
    </template>
    <DataTable :value="warehouse.items.value" :loading="warehouse.loading.value" dataKey="id">
      <template #empty>
        <UEmpty icon="pi pi-box" :title="t('admin.user_warehouse_empty')" />
      </template>
      <Column field="id" header="ID" sortable>
        <template #body="{ data }"
          ><span class="u-mono">{{ data.id }}</span></template
        >
      </Column>
      <Column field="product.name" :header="t('admin.name')" sortable>
        <template #body="{ data }"><UsersEntityLabel :entity="data.product" /></template>
      </Column>
      <Column field="amount" :header="t('admin.quantity')" sortable>
        <template #body="{ data }"
          ><span class="u-num">{{ t('store.pieces', { amount: data.amount }) }}</span></template
        >
      </Column>
      <Column :header="t('admin.categories')">
        <template #body="{ data }">
          <div class="users-warehouse__tags">
            <UPill v-for="category in data.product.categories" :key="category.id" tone="off" :label="category.name" />
          </div>
        </template>
      </Column>
      <Column headerStyle="width: 1%">
        <template #body="{ data }">
          <URowActions :actions="rowActions(data)" :moreLabel="t('admin.more_actions')" />
        </template>
      </Column>
    </DataTable>
    <UsersGiveStockDialog v-model:visible="giving" :kind="kind" :servers="giveServers" :saving="warehouse.loading.value" @submit="give" />
  </UPanel>
</template>

<script setup lang="ts">
import type { RowAction } from '~/components/ui/RowActions.vue'
import { scopedServers, useServerScope } from '~/composables/useAccess'
import { USER_ACCESS } from '~/constants/users'
import type { StockKind, UserServer, WarehouseItem } from '~/types/users'

const props = defineProps<{ uuid: string; servers: UserServer[] }>()

const { t } = useI18n()
const confirm = useConfirmAction()

const giving = ref(false)
const kind = ref<StockKind>('product')
const warehouse = useUserWarehouse(toRef(props, 'uuid'))
const giveScope = useServerScope(USER_ACCESS.canGive)
const giveServers = computed(() => scopedServers(props.servers, giveScope.value))

const rowActions = (item: WarehouseItem): RowAction[] => [
  {
    key: 'remove',
    inline: true,
    danger: true,
    label: t('admin.warehouse_item_delete'),
    icon: 'pi pi-trash',
    perm: USER_ACCESS.canGive,
    command: () => confirm.remove({ header: t('admin.warehouse_item_delete'), accept: () => warehouse.remove(item.id) }),
  },
]

function open(next: StockKind) {
  kind.value = next
  giving.value = true
}

async function give(body: Record<string, unknown>) {
  if (await warehouse.give(kind.value, body)) giving.value = false
}

onMounted(() => warehouse.select(giveServers.value[0] ?? null))
</script>

<style scoped>
.users-warehouse__server {
  min-width: 180px;
}

.users-warehouse__tags {
  display: flex;
  flex-wrap: wrap;
  gap: 4px;
}
</style>
