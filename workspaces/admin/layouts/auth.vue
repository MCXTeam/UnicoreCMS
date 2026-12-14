<template>
  <main class="admin-auth">
    <div class="admin-auth__panel">
      <div class="admin-auth__brand"><img src="/logo.png" alt="" width="40" height="40" />UnicoreCMS</div>
      <slot />
    </div>
  </main>
</template>

<style scoped>
.admin-auth {
  display: grid;
  place-items: center;
  min-height: 100vh;
  min-height: 100dvh;
  padding: var(--ui-space-4);
  background: var(--surface-ground);
}
.admin-auth__panel {
  width: min(100%, 28rem);
  min-width: 0;
  padding: clamp(var(--ui-space-4), 5vw, var(--ui-space-8));
  background: var(--surface-card);
  border: 1px solid var(--surface-border);
  border-radius: var(--ui-radius-dialog);
}
.admin-auth__brand {
  display: flex;
  align-items: center;
  gap: var(--ui-space-2);
  margin-bottom: var(--ui-space-6);
  font-size: var(--ui-title-subsection);
  font-weight: 700;
}
.admin-auth :deep(h1) {
  margin: 0 0 var(--ui-space-1);
  font-size: var(--ui-title-page);
}
.admin-auth :deep(button[type='submit']) {
  min-height: var(--ui-control-lg);
}
</style>
