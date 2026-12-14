<template>
  <div class="bonuses">
    <UPageHeader :title="t('admin.payment_bonuses_title')" :count="rewards.loaded ? rewards.items.length : undefined">
      <template #actions>
        <UCan :perm="BONUS_PAYMENT_PERMISSIONS.create">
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
          <UEmpty icon="pi pi-percentage" :title="t('common.no_results')" />
        </template>
        <Column field="id" header="ID" sortable>
          <template #body="{ data }"
            ><span class="u-num u-muted">{{ data.id }}</span></template
          >
        </Column>
        <Column field="amount" :header="t('admin.amount')" sortable>
          <template #body="{ data }">
            <div class="bonuses__entity">
              <IconAvatar :path="data.icon" />
              <strong class="u-num">{{ money(data.amount, 'real') }}</strong>
            </div>
          </template>
        </Column>
        <Column field="bonus" :header="t('admin.payment_bonus')" sortable>
          <template #body="{ data }"
            ><span class="u-num">{{ data.bonus }}%</span></template
          >
        </Column>
        <Column headerStyle="width: 1%">
          <template #body="{ data }"><URowActions :actions="actionsFor(data)" :moreLabel="t('admin.more_actions')" /></template>
        </Column>
      </DataTable>
    </UPanel>

    <MoneyBonusDialog v-model:visible="dialog" :bonus="current" :saving="rewards.saving" @save="submit" />
    <UIconDialog
      v-model:visible="iconDialog"
      :entity="current"
      :endpoint="`${PAYMENT_BONUS_ENDPOINT}/icon`"
      :header="t('admin.payment_bonus_icon')"
      @changed="rewards.load"
    />
  </div>
</template>

<script setup lang="ts">
import type { RowAction } from '~/components/ui/RowActions.vue'
import { BONUS_PAYMENT_PERMISSIONS, PAYMENT_BONUS_ENDPOINT } from '~/constants/money'
import type { PaymentBonusDraft, PaymentBonusRow } from '~/types/money'

const { t } = useI18n()
const { money } = useFormat()

useHead({ title: computed(() => t('admin.payment_bonuses_title')) })

const rewards = reactive(useMoneyRewards<PaymentBonusRow>(PAYMENT_BONUS_ENDPOINT, { searchFields: ['id', 'amount', 'bonus'] }))
const current = ref<PaymentBonusRow | null>(null)
const dialog = ref(false)
const iconDialog = ref(false)

function actionsFor(bonus: PaymentBonusRow): RowAction[] {
  return [
    {
      key: 'edit',
      inline: true,
      label: t('admin.edit'),
      icon: 'pi pi-pencil',
      perm: BONUS_PAYMENT_PERMISSIONS.update,
      command: () => openDialog(bonus),
    },
    {
      key: 'icon',
      label: t('admin.payment_bonus_icon'),
      icon: 'pi pi-images',
      perm: BONUS_PAYMENT_PERMISSIONS.update,
      command: () => openIconDialog(bonus),
    },
    {
      key: 'delete',
      label: t('admin.delete'),
      icon: 'pi pi-trash',
      danger: true,
      perm: BONUS_PAYMENT_PERMISSIONS.delete,
      command: () => rewards.remove(bonus),
    },
  ]
}

function openDialog(bonus: PaymentBonusRow | null = null) {
  current.value = bonus
  dialog.value = true
}

function openIconDialog(bonus: PaymentBonusRow) {
  current.value = bonus
  iconDialog.value = true
}

async function submit(draft: PaymentBonusDraft) {
  if (!(await rewards.save(draft))) return
  dialog.value = false
  await rewards.load()
}

onMounted(rewards.load)
</script>

<style scoped>
.bonuses {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.bonuses__entity {
  display: flex;
  align-items: center;
  gap: 12px;
}
</style>
