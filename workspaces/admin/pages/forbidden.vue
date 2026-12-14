<template>
  <div v-if="denied" class="forbidden">
    <UPageHeader :title="section" />
    <UPanel>
      <UEmpty icon="pi pi-lock" :title="t('admin.section_denied_title')" :text="requirement">
        <template #actions>
          <Button :label="t('error.to_home')" icon="pi pi-home" @click="navigateTo('/')" />
          <Button v-if="canGoBack" :label="t('common.back')" icon="pi pi-arrow-left" severity="secondary" outlined @click="router.back()" />
        </template>
      </UEmpty>
    </UPanel>
  </div>
</template>

<script setup lang="ts">
const { t } = useI18n()
const router = useRouter()
const { from, denied, section, requirement } = useRouteDenial()

useHead({ title: section })

const canGoBack = ref(false)

onMounted(() =>
  watch(
    from,
    () => {
      canGoBack.value = Boolean(window.history.state?.back)
    },
    { immediate: true, flush: 'post' },
  ),
)

watchEffect(() => {
  if (!denied.value) navigateTo(from.value || '/', { replace: true })
})
</script>

<style scoped>
.forbidden {
  display: flex;
  flex-direction: column;
  gap: 20px;
}
</style>
