<template>
  <div class="kit-items">
    <div v-if="model.length" class="kit-items__head" aria-hidden="true">
      <span>{{ t('admin.store_product') }}</span>
      <span>{{ t('admin.quantity') }}</span>
    </div>
    <TransitionGroup name="u-list" tag="div" class="kit-items__list">
      <div v-for="(item, index) in model" :key="keyOf(item)" class="kit-items__row">
        <StoreEntitySearch
          v-model="item.product"
          url="/store/products"
          :placeholder="t('admin.not_selected')"
          :aria-label="t('admin.store_product')"
        />
        <InputNumber v-model="item.amount" :min="1" :aria-label="t('admin.quantity')" />
        <Button
          icon="pi pi-trash"
          severity="danger"
          text
          :aria-label="t('admin.delete')"
          v-tooltip.top="t('admin.delete')"
          @click="removeItem(index)"
        />
      </div>
    </TransitionGroup>
    <Transition name="u-fade">
      <p v-if="!model.length" class="kit-items__empty u-muted">{{ t('admin.kit_items_empty') }}</p>
    </Transition>
    <div>
      <Button :label="t('admin.add')" icon="pi pi-plus" severity="secondary" outlined size="small" @click="addItem" />
    </div>
  </div>
</template>

<script setup lang="ts">
import type { StoreKitItem } from '~/types/store'

const model = defineModel<StoreKitItem[]>({ default: () => [] })

const { t } = useI18n()

const keys = new WeakMap<object, number>()
let sequence = 0

function keyOf(item: StoreKitItem) {
  const raw = toRaw(item)
  if (!keys.has(raw)) keys.set(raw, ++sequence)
  return keys.get(raw)
}

function addItem() {
  model.value = [...model.value, { product: null, amount: 1 }]
}

function removeItem(index: number) {
  model.value = model.value.filter((_item, position) => position !== index)
}
</script>

<style scoped>
.kit-items {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.kit-items__head,
.kit-items__row {
  display: grid;
  grid-template-columns: minmax(0, 1fr) 120px 32px;
  gap: 8px;
  align-items: center;
}

.kit-items__row > * {
  min-width: 0;
}

.kit-items__row :deep(.p-autocomplete),
.kit-items__row :deep(.p-inputnumber) {
  width: 100%;
}

.kit-items__row :deep(.p-autocomplete-input),
.kit-items__row :deep(.p-inputnumber-input) {
  flex: 1;
  min-width: 0;
  width: 100%;
}

.kit-items__head {
  font-size: var(--u-t-xs);
  font-weight: 550;
  color: var(--u-ink-2);
}

.kit-items__list {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.kit-items__empty {
  font-size: var(--u-t-sm);
}
</style>
