<template>
  <div class="payment-settings">
    <UPageHeader :title="t('admin.payment_settings_title')" :subtitle="t('admin.payment_settings_hint')" />

    <UPanel v-if="settings.loading">
      <div class="payment-settings__loading"><USkeleton v-for="index in 4" :key="index" height="44px" /></div>
    </UPanel>
    <UPanel v-else-if="settings.loadFailed">
      <UEmpty icon="pi pi-exclamation-triangle" :title="t('admin.payment_load_error')" />
    </UPanel>
    <Tabs v-else v-model:value="section" lazy>
      <TabList>
        <Tab v-for="item in PAYMENT_SETTINGS_SECTIONS" :key="item.key" :value="item.key">{{ t(item.label) }}</Tab>
      </TabList>
      <TabPanels>
        <TabPanel value="providers">
          <div class="payment-settings__providers">
            <MoneyProviderList
              :providers="settings.providers"
              :selected="settings.selected"
              :disabled="settings.savingProvider"
              @select="settings.select"
            />
            <MoneyProviderForm
              v-if="settings.draft"
              v-model:draft="settings.draft"
              :saving="settings.savingProvider"
              @save="settings.saveProvider"
            />
          </div>
        </TabPanel>
        <TabPanel value="rates">
          <MoneyRatesForm
            v-model:rates="settings.rates"
            :providers="settings.providers"
            :snapshot="settings.snapshot"
            :saving="settings.savingRates"
            :refreshing="settings.refreshing"
            @save="settings.saveRates"
            @refresh="settings.refreshRates"
          />
        </TabPanel>
      </TabPanels>
    </Tabs>
  </div>
</template>

<script setup lang="ts">
import { PAYMENT_SETTINGS_SECTIONS } from '~/constants/money'

const { t } = useI18n()

useHead({ title: computed(() => t('admin.payment_settings_title')) })

const settings = reactive(usePaymentSettings())
const section = ref<string>(PAYMENT_SETTINGS_SECTIONS[0].key)

onMounted(settings.load)
</script>

<style scoped>
.payment-settings {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.payment-settings__loading {
  display: grid;
  gap: 12px;
}

.payment-settings__providers {
  display: grid;
  grid-template-columns: minmax(240px, 300px) minmax(0, 1fr);
  gap: 16px;
  align-items: start;
}

@media (max-width: 900px) {
  .payment-settings__providers {
    grid-template-columns: minmax(0, 1fr);
  }
}
</style>
