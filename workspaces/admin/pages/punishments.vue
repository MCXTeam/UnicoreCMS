<template>
  <div class="punishments">
    <UPageHeader />

    <Transition name="u-rise">
      <UCallout v-if="state.error.value" tone="danger">{{ state.error.value }}</UCallout>
    </Transition>

    <Tabs v-model:value="section">
      <TabList>
        <Tab v-for="tab in sections" :key="tab.value" :value="tab.value">{{ tab.label }}</Tab>
      </TabList>
      <TabPanels>
        <TabPanel :value="PUNISHMENT_SECTIONS.cases"><PunishmentsCases :state="state" /></TabPanel>
        <TabPanel v-if="state.options.value.canManageGroups" :value="PUNISHMENT_SECTIONS.groups"
          ><PunishmentsGroups :state="state"
        /></TabPanel>
        <TabPanel :value="PUNISHMENT_SECTIONS.purchases"><PunishmentsPurchases :state="state" :active="section === PUNISHMENT_SECTIONS.purchases" /></TabPanel>
        <TabPanel :value="PUNISHMENT_SECTIONS.instances"><PunishmentsInstances :state="state" /></TabPanel>
        <TabPanel v-if="state.options.value.canManageSettings" :value="PUNISHMENT_SECTIONS.settings"
          ><PunishmentsSettings :state="state"
        /></TabPanel>
      </TabPanels>
    </Tabs>
  </div>
</template>

<script setup lang="ts">
import { PUNISHMENT_SECTIONS } from '~/constants/punishments'
import { QUERY_KEYS } from '~/constants/query-actions'

const { t } = useI18n()
const state = usePunishmentAdmin()

const section = ref<string>(PUNISHMENT_SECTIONS.cases)

const sections = computed(() => [
  { value: PUNISHMENT_SECTIONS.cases, label: t('punishments.title') },
  ...(state.options.value.canManageGroups ? [{ value: PUNISHMENT_SECTIONS.groups, label: t('punishments.groups') }] : []),
  { value: PUNISHMENT_SECTIONS.purchases, label: t('punishments.purchases') },
  { value: PUNISHMENT_SECTIONS.instances, label: t('punishments.instances') },
  ...(state.options.value.canManageSettings ? [{ value: PUNISHMENT_SECTIONS.settings, label: t('punishments.settings') }] : []),
])

useQueryAction(QUERY_KEYS.section, (value) => {
  if (sections.value.some((tab) => tab.value === value)) section.value = value
})
</script>

<style scoped>
.punishments {
  display: flex;
  flex-direction: column;
  gap: 20px;
  min-width: 0;
}
</style>
