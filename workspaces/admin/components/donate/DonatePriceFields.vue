<template>
  <div class="donate-price">
    <UField
      :label="t('admin.donate_purchasable')"
      :hint="model.purchasable ? undefined : t('admin.donate_manual_only')"
      field="purchasable"
      v-slot="{ id, disabled }"
    >
      <UCheck v-model="model.purchasable" :inputId="id" :disabled="disabled" :label="t('admin.donate_purchasable_on')" />
    </UField>

    <Transition name="u-rise">
      <UFormGrid v-if="model.purchasable">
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
      </UFormGrid>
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

    <UCheck v-model="model.hidden" :inputId="`${prefix}-hidden`" :label="t('admin.hidden_item')" :hint="t('admin.hidden_item_hint')" />
    <UCheck v-model="model.giftable" :inputId="`${prefix}-giftable`" :disabled="!model.purchasable" :label="t('admin.giftable')" />
    <UCheck
      v-model="model.regiftable"
      :inputId="`${prefix}-regiftable`"
      :disabled="!model.purchasable || !model.giftable"
      :label="t('admin.regiftable')"
      :hint="t('admin.regiftable_hint')"
    />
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
</style>
