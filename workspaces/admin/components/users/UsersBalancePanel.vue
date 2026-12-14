<template>
  <div v-if="canBalanceReal || canBalanceBonus || canMoneyServers" class="users-balance">
    <UPanel v-if="canBalanceReal || canBalanceBonus" :title="t('admin.user_balance_title')">
      <div class="users-balance__fields">
        <UField v-if="canBalanceReal" :label="t('admin.balance_real')" v-slot="{ id }">
          <div class="users-balance__row">
            <InputNumber
              v-model="real"
              :inputId="id"
              mode="decimal"
              :minFractionDigits="decimals.real"
              :maxFractionDigits="decimals.real"
            />
            <Button
              :loading="money.saving.value"
              :disabled="real === null"
              :label="t('common.save')"
              severity="secondary"
              @click="real !== null && money.saveReal(real)"
            />
          </div>
        </UField>
        <UField v-if="canBalanceBonus" :label="t('admin.balance_virtual')" v-slot="{ id }">
          <div class="users-balance__row">
            <InputNumber
              v-model="virtual"
              :inputId="id"
              mode="decimal"
              :minFractionDigits="decimals.virtual"
              :maxFractionDigits="decimals.virtual"
            />
            <Button
              :loading="money.saving.value"
              :disabled="virtual === null"
              :label="t('common.save')"
              severity="secondary"
              @click="virtual !== null && money.saveVirtual(virtual)"
            />
          </div>
        </UField>
      </div>
    </UPanel>

    <UPanel v-if="canMoneyServers" :title="t('admin.user_money_title')" flush>
      <DataTable :value="visibleRows" :loading="money.loading.value" dataKey="server.id">
        <template #empty>
          <UEmpty icon="pi pi-server" :title="t('admin.servers_empty')" />
        </template>
        <Column field="server.name" :header="t('cabinet.server')">
          <template #body="{ data }"><UsersEntityLabel :entity="data.server" /></template>
        </Column>
        <Column field="money" :header="t('admin.quantity')">
          <template #body="{ data }">
            <InputNumber
              v-model="data.money"
              mode="decimal"
              :aria-label="t('admin.quantity')"
              :minFractionDigits="decimals.ingame"
              :maxFractionDigits="decimals.ingame"
            />
          </template>
        </Column>
        <Column headerStyle="width: 1%">
          <template #body="{ data }">
            <URowActions :actions="rowActions(data)" :moreLabel="t('admin.more_actions')" />
          </template>
        </Column>
      </DataTable>
    </UPanel>
  </div>
</template>

<script setup lang="ts">
import type { RowAction } from '~/types/ui'
import { usePermissions } from '~/composables/useAccess'
import { USER_ACCESS } from '~/constants/users'
import type { UserMoneyRow, UserProfile } from '~/types/users'

const props = defineProps<{ user: UserProfile }>()
const emit = defineEmits<{ changed: [] }>()

const { t } = useI18n()
const { canOn } = usePermissions()
const { canBalanceReal, canBalanceBonus, canMoneyServers } = useAccess({
  canBalanceReal: USER_ACCESS.canBalanceReal,
  canBalanceBonus: USER_ACCESS.canBalanceBonus,
  canMoneyServers: USER_ACCESS.canMoneyServers,
})
const config = useRuntimeConfig().public
const decimals = { real: config.realDecimals, virtual: config.virtualDecimals, ingame: config.ingameDecimals }

const uuid = computed(() => props.user.uuid)
const money = useUserMoney(uuid, async () => emit('changed'))
const real = ref<number | null>(props.user.real)
const virtual = ref<number | null>(props.user.virtual)

const visibleRows = computed(() => money.rows.value.filter((row) => canOn(USER_ACCESS.canMoneyServers, row.server)))

const rowActions = (row: UserMoneyRow): RowAction[] => [
  { key: 'save', inline: true, label: t('common.save'), icon: 'pi pi-check', command: () => money.saveServer(row.server.id) },
]

watch(
  () => [props.user.real, props.user.virtual],
  ([nextReal, nextVirtual]) => {
    real.value = nextReal
    virtual.value = nextVirtual
  },
)

onMounted(money.load)
</script>

<style scoped>
.users-balance {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.users-balance__fields {
  display: flex;
  flex-wrap: wrap;
  gap: 16px 24px;
}

.users-balance__fields > * {
  flex: 1 1 260px;
}

.users-balance__row {
  display: flex;
  gap: 8px;
}

.users-balance__row :deep(.p-inputnumber) {
  flex: 1;
  min-width: 0;
}
</style>
