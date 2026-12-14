<template>
  <div class="config">
    <UPageHeader :title="t('settings.title')" :subtitle="t('settings.description')" />
    <SettingsPanel :editable="canUpdate" />
    <UCollapse v-if="canUpdate" v-model="advancedOpen" :title="t('settings.advanced_title')">
      <div class="config__advanced">
        <p class="config__hint u-muted">{{ t('settings.advanced_hint') }}</p>
        <AdvancedSettings v-if="advancedSeen" />
      </div>
    </UCollapse>
  </div>
</template>

<script setup lang="ts">
const { t } = useI18n()
const { canUpdate } = useAccess({ canUpdate: 'panel.config.update' })
const advancedOpen = ref(false)
const advancedSeen = ref(false)

watch(advancedOpen, (open) => {
  if (open) advancedSeen.value = true
})

useHead({ title: computed(() => t('settings.title')) })
</script>

<style scoped>
.config {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.config__advanced {
  display: flex;
  flex-direction: column;
  gap: 12px;
  padding-top: 4px;
}

.config__hint {
  font-size: var(--u-t-sm);
}
</style>
