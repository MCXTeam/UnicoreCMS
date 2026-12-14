<template>
  <UPanel as="form" :title="t('admin.payment_rates_title')" :subtitle="t('admin.payment_rates_hint')" @submit.prevent="emit('save')">
    <div class="rates">
      <div class="rates__grid">
        <UField :label="t('admin.payment_rate_source')" :perm="PAYMENT_SETTINGS_PERMISSION" v-slot="{ id, disabled }">
          <Select
            :modelValue="rates.mode"
            :inputId="id"
            :options="modeOptions"
            optionLabel="label"
            optionValue="value"
            :disabled="disabled"
            @update:modelValue="rates = { ...rates, mode: $event }"
          />
        </UField>
        <UField :label="t('admin.payment_base_currency')" v-slot="{ id }">
          <InputText :id="id" :modelValue="rates.baseCurrency" readonly />
        </UField>
      </div>

      <Transition name="u-fade" mode="out-in">
        <div v-if="rates.mode === 'cbr'" key="cbr" class="rates__section">
          <div class="rates__bar">
            <span class="rates__date">
              {{ snapshot ? t('admin.payment_rate_date', { date: snapshot.date }) : t('admin.payment_rates_not_loaded') }}
            </span>
            <UCan :perm="PAYMENT_SETTINGS_PERMISSION">
              <Button
                type="button"
                :label="t('admin.payment_rates_refresh')"
                icon="pi pi-refresh"
                severity="secondary"
                size="small"
                :loading="refreshing"
                @click="emit('refresh')"
              />
            </UCan>
          </div>
          <UCallout v-if="stale" tone="warn">{{ t('admin.payment_rates_stale') }}</UCallout>
          <UKeyValue v-if="snapshot" :items="snapshotItems" />
        </div>
        <div v-else key="manual" class="rates__section">
          <div class="rates__grid">
            <UField
              v-for="code in manualCodes"
              :key="code"
              :label="`1 ${code} = RUB`"
              :perm="PAYMENT_SETTINGS_PERMISSION"
              v-slot="{ id, disabled }"
            >
              <div class="rates__input">
                <InputNumber
                  :inputId="id"
                  :modelValue="rates.manualRates[code]"
                  :min="RATE_MIN"
                  :maxFractionDigits="RATE_MAX_FRACTION_DIGITS"
                  :useGrouping="false"
                  :disabled="disabled || code === FIXED_RATE_CODE"
                  @update:modelValue="rates = setManualRate(rates, code, $event)"
                />
                <UCan :perm="PAYMENT_SETTINGS_PERMISSION">
                  <Button
                    v-if="code !== FIXED_RATE_CODE"
                    type="button"
                    icon="pi pi-times"
                    severity="secondary"
                    text
                    :aria-label="t('admin.payment_rate_remove', { code })"
                    v-tooltip.top="t('admin.payment_rate_remove', { code })"
                    @click="rates = removeManualRate(rates, code)"
                  />
                </UCan>
              </div>
            </UField>
          </div>
          <UCan :perm="PAYMENT_SETTINGS_PERMISSION">
            <UField :label="t('admin.payment_rate_add')" v-slot="{ id }">
              <div class="rates__input rates__add">
                <InputText
                  v-model="newCurrency"
                  :id="id"
                  :maxlength="CURRENCY_CODE_LENGTH"
                  placeholder="USD"
                  @keydown.enter.prevent="addCurrency"
                />
                <Button
                  type="button"
                  :label="t('admin.add')"
                  icon="pi pi-plus"
                  severity="secondary"
                  :disabled="!isCurrencyCode(newCurrency)"
                  @click="addCurrency"
                />
              </div>
            </UField>
          </UCan>
        </div>
      </Transition>
    </div>
    <template v-if="canUpdate" #footer>
      <Button type="submit" :label="t('common.save')" icon="pi pi-check" :loading="saving" />
    </template>
  </UPanel>
</template>

<script setup lang="ts">
import { useAccess } from '~/composables/useAccess'
import {
  CURRENCY_CODE_LENGTH,
  FIXED_RATE_CODE,
  PAYMENT_SETTINGS_PERMISSION,
  RATE_MAX_FRACTION_DIGITS,
  RATE_MIN,
  RATE_MODES,
} from '~/constants/money'
import type { GatewayProvider, PaymentRates, RatesSnapshot } from '~/types/money'

const props = defineProps<{ providers: GatewayProvider[]; snapshot: RatesSnapshot | null; saving: boolean; refreshing: boolean }>()
const emit = defineEmits<{ save: []; refresh: [] }>()
const rates = defineModel<PaymentRates>('rates', { required: true })

const { t } = useI18n()
const { canUpdate } = useAccess({ canUpdate: PAYMENT_SETTINGS_PERMISSION })
const newCurrency = ref('')

const modeOptions = computed(() => RATE_MODES.map((mode) => ({ value: mode.value, label: t(mode.label) })))
const manualCodes = computed(() => Object.keys(rates.value.manualRates))
const stale = computed(() => isRatesStale(props.snapshot))

const snapshotItems = computed(() =>
  snapshotCurrencies(rates.value, props.providers).map((code) => {
    const rate = props.snapshot?.rates[code]

    return { label: `1 ${code}`, value: rate === undefined ? t('admin.payment_rate_missing') : `${rate} RUB` }
  }),
)

function addCurrency() {
  rates.value = addManualRate(rates.value, newCurrency.value)
  newCurrency.value = ''
}
</script>

<style scoped>
.rates {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.rates__grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 16px;
}

.rates__section {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.rates__bar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 12px;
}

.rates__date {
  font-weight: 550;
}

.rates__input {
  display: flex;
  align-items: center;
  gap: 8px;
}

.rates__input :deep(.p-inputnumber),
.rates__input :deep(.p-inputtext) {
  flex: 1;
  min-width: 0;
}

.rates__add :deep(.p-inputtext) {
  flex: 0 1 96px;
  text-transform: uppercase;
}

@media (max-width: 640px) {
  .rates__grid {
    grid-template-columns: minmax(0, 1fr);
  }
}
</style>
