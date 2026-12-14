<template>
  <UField :label="t('admin.features_block')">
    <div class="donate-features">
      <TransitionGroup name="u-list" tag="ol" class="donate-features__list">
        <li v-for="(feature, index) in model" :key="keyOf(feature)" class="donate-features__item">
          <span class="donate-features__index u-num">{{ index + 1 }}</span>
          <div class="donate-features__fields">
            <InputText v-model="feature.title" :placeholder="t('admin.heading')" :aria-label="`${t('admin.heading')} ${index + 1}`" />
            <Textarea
              v-model="feature.description"
              :placeholder="t('admin.description')"
              :aria-label="`${t('admin.description')} ${index + 1}`"
              autoResize
              rows="1"
            />
          </div>
          <div class="donate-features__actions">
            <Button
              icon="pi pi-arrow-up"
              text
              severity="secondary"
              size="small"
              :disabled="index === 0"
              :aria-label="t('admin.donate_feature_up')"
              v-tooltip.top="t('admin.donate_feature_up')"
              @click="move(index, -1)"
            />
            <Button
              icon="pi pi-arrow-down"
              text
              severity="secondary"
              size="small"
              :disabled="index === model.length - 1"
              :aria-label="t('admin.donate_feature_down')"
              v-tooltip.top="t('admin.donate_feature_down')"
              @click="move(index, 1)"
            />
            <Button
              icon="pi pi-trash"
              text
              severity="danger"
              size="small"
              :aria-label="t('admin.donate_feature_remove')"
              v-tooltip.top="t('admin.donate_feature_remove')"
              @click="remove(index)"
            />
          </div>
        </li>
      </TransitionGroup>
      <Transition name="u-fade">
        <p v-if="!model.length" class="donate-features__empty">{{ t('admin.donate_features_empty') }}</p>
      </Transition>
      <Button
        :label="t('admin.donate_feature_add')"
        icon="pi pi-plus"
        severity="secondary"
        text
        size="small"
        class="donate-features__add"
        @click="add"
      />
    </div>
  </UField>
</template>

<script setup lang="ts">
import type { DonateFeature } from '~/types/donate'

const model = defineModel<DonateFeature[]>({ default: () => [] })

const { t } = useI18n()

const keys = new WeakMap<DonateFeature, number>()
let nextKey = 0

function keyOf(feature: DonateFeature) {
  if (!keys.has(feature)) keys.set(feature, nextKey++)
  return keys.get(feature)
}

function add() {
  model.value = [...model.value, { title: null, description: null }]
}

function remove(index: number) {
  model.value = model.value.filter((_feature, position) => position !== index)
}

function move(index: number, step: number) {
  const next = [...model.value]
  const [feature] = next.splice(index, 1)
  next.splice(index + step, 0, feature)
  model.value = next
}
</script>

<style scoped>
.donate-features {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.donate-features__list {
  display: flex;
  flex-direction: column;
  gap: 8px;
  margin: 0;
  padding: 0;
  list-style: none;
}

.donate-features__item {
  display: flex;
  align-items: flex-start;
  gap: 12px;
  padding: 12px;
  background: var(--u-panel-sunken);
  border: 1px solid var(--u-line);
  border-radius: var(--u-r-inner);
}

.donate-features__index {
  flex: 0 0 20px;
  padding-top: 8px;
  font-size: var(--u-t-sm);
  color: var(--u-ink-3);
  text-align: center;
}

.donate-features__fields {
  display: flex;
  flex: 1;
  flex-direction: column;
  gap: 8px;
  min-width: 0;
}

.donate-features__actions {
  display: flex;
  flex-shrink: 0;
  align-items: center;
}

.donate-features__empty {
  margin: 0;
  font-size: var(--u-t-sm);
  color: var(--u-ink-2);
}

.donate-features__add {
  align-self: flex-start;
}

@media (max-width: 520px) {
  .donate-features__item {
    flex-wrap: wrap;
  }

  .donate-features__actions {
    margin-left: auto;
  }
}
</style>
