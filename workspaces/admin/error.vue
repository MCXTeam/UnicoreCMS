<template>
  <NuxtLayout name="auth">
    <section class="error-page" role="alert">
      <span class="error-page__icon"><i :class="copy.icon" aria-hidden="true" /></span>
      <p class="error-page__code u-mono u-num">{{ code }}</p>
      <h1>{{ t(copy.title) }}</h1>
      <p class="error-page__text u-muted">{{ t(copy.text) }}</p>
      <UCollapse v-if="details" v-model="detailsOpen" class="error-page__details" :title="t('error.details')">
        <p class="error-page__trace u-mono">{{ details }}</p>
      </UCollapse>
      <div class="error-page__actions">
        <Button :label="t('error.to_home')" icon="pi pi-home" @click="toHome" />
        <Button v-if="canRetry" :label="t('admin.refresh')" icon="pi pi-refresh" severity="secondary" outlined @click="retry" />
      </div>
    </section>
  </NuxtLayout>
</template>

<script setup lang="ts">
import { ERROR_PAGE_COPY, ERROR_PAGE_DEFAULT_CODE, ERROR_PAGE_FALLBACK_COPY, ERROR_PAGE_RETRY_EXCLUDED } from '~/constants/error-page'

const props = defineProps<{ error: { statusCode?: number; message?: string } | null }>()

const { t } = useI18n()

const detailsOpen = ref(false)

const code = computed(() => props.error?.statusCode || ERROR_PAGE_DEFAULT_CODE)
const copy = computed(() => ERROR_PAGE_COPY[code.value] ?? ERROR_PAGE_FALLBACK_COPY)
const canRetry = computed(() => !ERROR_PAGE_RETRY_EXCLUDED.includes(code.value))
const details = computed(() => (ERROR_PAGE_COPY[code.value] ? '' : props.error?.message || ''))

const toHome = () => clearError({ redirect: '/' })
const retry = () => reloadNuxtApp({ persistState: false })
</script>

<style scoped>
.error-page {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 8px;
}

.error-page__icon {
  display: grid;
  place-items: center;
  width: 48px;
  height: 48px;
  margin-bottom: 8px;
  border-radius: var(--u-r-panel);
  background: var(--u-accent-soft);
  color: var(--u-accent-text);
  font-size: 20px;
}

.error-page__code {
  color: var(--u-ink-3);
  font-size: var(--u-t-sm);
  font-weight: 600;
}

.error-page__text {
  font-size: var(--u-t-sm);
  line-height: 1.5;
}

.error-page__details {
  align-self: stretch;
  margin-top: 8px;
}

.error-page__trace {
  font-size: var(--u-t-xs);
  line-height: 1.5;
  overflow-wrap: anywhere;
}

.error-page__actions {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  margin-top: 16px;
}
</style>
