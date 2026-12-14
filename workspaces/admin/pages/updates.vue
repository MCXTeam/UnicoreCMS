<template>
  <div class="updates" :aria-busy="loading || pending">
    <UPageHeader :title="t('updates.title')">
      <template #actions>
        <Button
          :label="t('admin.refresh')"
          icon="pi pi-refresh"
          severity="secondary"
          outlined
          :loading="loading"
          @click="state.refresh()"
        />
      </template>
    </UPageHeader>

    <Transition name="u-rise">
      <UCallout v-if="error" tone="danger">{{ error }}</UCallout>
    </Transition>

    <Transition name="u-rise">
      <UpdatesSetup v-if="showSetup" @connected="state.refresh()" />
    </Transition>

    <UpdatesPrepare v-if="status.configured" :state="state" />

    <Transition name="u-rise">
      <UpdatesOperation v-if="operation" :state="state" :op="operation" @diff="diffPath = $event" />
    </Transition>

    <Transition name="u-rise">
      <UpdatesHistory v-if="status.operations.length > 1" :operations="status.operations.slice(1)" />
    </Transition>

    <UpdatesDiffDialog v-model:path="diffPath" :state="state" />
  </div>
</template>

<script setup lang="ts">
const { t } = useI18n()

useHead({ title: computed(() => t('updates.title')) })

const state = useUpdates()
const { status, operation, loading, pending, error, setupPending } = state

const diffPath = ref<string | null>(null)

const showSetup = computed(() => (!status.value.configured || setupPending.value) && !loading.value)
</script>

<style scoped>
.updates {
  display: flex;
  flex-direction: column;
  gap: 20px;
  min-width: 0;
}
</style>
