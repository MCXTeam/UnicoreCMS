<template>
  <main class="auth">
    <div class="auth__panel">
      <div class="auth__brand">
        <img src="/logo.png" alt="" width="36" height="36" />
        <span>
          UnicoreCMS
          <small>{{ t('admin.panel_caption') }}</small>
        </span>
      </div>
      <slot />
    </div>
  </main>
</template>

<script setup lang="ts">
const { t } = useI18n()
</script>

<style scoped>
.auth {
  display: grid;
  place-items: center;
  min-height: 100dvh;
  padding: 16px;
  background: var(--u-shell);
}

.auth__panel {
  width: min(100%, 26rem);
  min-width: 0;
  padding: clamp(20px, 5vw, 32px);
  background: var(--u-canvas);
  border-radius: var(--u-r-frame);
  box-shadow: var(--u-shadow-dialog);
  animation: auth-in var(--u-dur-slow) var(--u-ease);
}

.auth__brand {
  display: flex;
  align-items: center;
  gap: 12px;
  margin-bottom: 24px;
  font-size: var(--u-t-lg);
  font-weight: 650;
}

.auth__brand small {
  display: block;
  font-size: var(--u-t-xs);
  font-weight: 400;
  color: var(--u-ink-2);
}

.auth :deep(h1) {
  margin-bottom: 4px;
  font-size: var(--u-t-xl);
}

.auth :deep(.field) {
  display: flex;
  flex-direction: column;
  gap: 6px;
  margin-bottom: 16px;
}

.auth :deep(label) {
  font-size: var(--u-t-sm);
  font-weight: 550;
}

.auth :deep(button[type='submit']) {
  width: 100%;
  min-height: var(--u-h-lg);
  margin-top: 4px;
}

@keyframes auth-in {
  from {
    opacity: 0;
    transform: translateY(8px) scale(0.99);
  }
}
</style>
