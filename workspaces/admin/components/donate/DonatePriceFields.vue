<template>
  <div class="donate-price">
    <UField
      :label="t('admin.donate_purchasable')"
      :hint="model.purchasable ? undefined : t('admin.donate_manual_only')"
      field="purchasable"
      v-slot="{ id, disabled }"
    >
      <div class="donate-price__check">
        <Checkbox v-model="model.purchasable" :inputId="id" binary :disabled="disabled" />
        <label :for="id">{{ t('admin.donate_purchasable_on') }}</label>
      </div>
    </UField>

    <Transition name="u-rise">
      <div v-if="model.purchasable" class="donate-price__pair">
        <UFormField
          v-model="model.price"
          name="price"
          :label="t('admin.price')"
          :rules="PRICE_RULES"
          field="price"
          v-slot="{ id, value, update, blur, disabled }"
        >
          <InputNumber
            :inputId="id"
            :modelValue="value"
            :disabled="disabled"
            mode="decimal"
            :minFractionDigits="realDecimals"
            :maxFractionDigits="realDecimals"
            @update:modelValue="update"
            @input="update($event.value)"
            @blur="blur()"
          />
        </UFormField>
        <UFormField
          v-model="model.sale"
          name="sale"
          :label="t('admin.sale')"
          :rules="SALE_RULES"
          field="sale"
          v-slot="{ id, value, update, blur, disabled }"
        >
          <InputNumber
            :inputId="id"
            :modelValue="value"
            :disabled="disabled"
            suffix=" %"
            :useGrouping="false"
            @update:modelValue="update"
            @input="update($event.value)"
            @blur="blur()"
          />
        </UFormField>
      </div>
    </Transition>

    <UFormField
      v-model="model.virtual_percent"
      name="virtual_percent"
      :label="t('admin.virtual_percent')"
      :rules="PERCENT_RULES"
      :hint="t('admin.virtual_percent_hint')"
      v-slot="{ id, value, update, blur }"
    >
      <InputNumber
        :inputId="id"
        :modelValue="value"
        suffix=" %"
        :useGrouping="false"
        @update:modelValue="update"
        @input="update($event.value)"
        @blur="blur()"
      />
    </UFormField>

    <UFormField
      v-model="model.referal_percent"
      name="referal_percent"
      :label="t('admin.referal_percent')"
      :rules="PERCENT_RULES"
      :hint="t('admin.referal_percent_hint')"
      v-slot="{ id, value, update, blur }"
    >
      <InputNumber
        :inputId="id"
        :modelValue="value"
        suffix=" %"
        :useGrouping="false"
        @update:modelValue="update"
        @input="update($event.value)"
        @blur="blur()"
      />
    </UFormField>

    <div class="donate-price__check">
      <Checkbox v-model="model.hidden" :inputId="`${prefix}-hidden`" binary />
      <label :for="`${prefix}-hidden`">{{ t('admin.hidden_item') }}</label>
      <i
        v-tooltip.right="t('admin.hidden_item_hint')"
        class="pi pi-question-circle"
        role="img"
        tabindex="0"
        :aria-label="t('admin.hidden_item_hint')"
      />
    </div>
    <div class="donate-price__check">
      <Checkbox v-model="model.giftable" :inputId="`${prefix}-giftable`" binary :disabled="!model.purchasable" />
      <label :for="`${prefix}-giftable`">{{ t('admin.giftable') }}</label>
    </div>
    <div class="donate-price__check">
      <Checkbox v-model="model.regiftable" :inputId="`${prefix}-regiftable`" binary :disabled="!model.purchasable || !model.giftable" />
      <label :for="`${prefix}-regiftable`">{{ t('admin.regiftable') }}</label>
      <i
        v-tooltip.right="t('admin.regiftable_hint')"
        class="pi pi-question-circle"
        role="img"
        tabindex="0"
        :aria-label="t('admin.regiftable_hint')"
      />
    </div>
  </div>
</template>

<script setup lang="ts">
import { PERCENT_RULES, PRICE_RULES, SALE_RULES } from '~/constants/donate'
import type { DonatePricing } from '~/types/donate'

defineProps<{ prefix: string }>()
const model = defineModel<DonatePricing>({ required: true })

const { t } = useI18n()
const realDecimals = useRuntimeConfig().public.realDecimals
</script>

<style scoped>
.donate-price {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.donate-price__pair {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 16px;
}

@media (max-width: 520px) {
  .donate-price__pair {
    grid-template-columns: minmax(0, 1fr);
  }
}

.donate-price__check {
  display: flex;
  align-items: center;
  gap: 10px;
}

.donate-price__check .pi {
  color: var(--u-ink-3);
  border-radius: 4px;
}
</style>
