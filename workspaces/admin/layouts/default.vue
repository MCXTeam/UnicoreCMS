<template>
  <div class="shell" :class="{ 'is-nav-open': navOpen }">
    <ShellRail class="shell__rail" @search="paletteOpen = true" @navigate="navOpen = false" />
    <Transition name="u-fade">
      <div v-if="navOpen" class="shell__scrim" aria-hidden="true" @click="navOpen = false" />
    </Transition>
    <main class="shell__field">
      <header class="shell__topbar">
        <Button icon="pi pi-bars" text :aria-label="t('footer.navigation')" @click="navOpen = true" />
        <NuxtLink to="/" class="shell__topbar-brand"><img src="/logo.png" alt="" width="26" height="26" />UnicoreCMS</NuxtLink>
        <Button icon="pi pi-search" text :aria-label="t('admin.search_everywhere')" @click="paletteOpen = true" />
      </header>
      <div class="shell__page">
        <slot />
      </div>
    </main>
    <ShellCommandPalette v-model:visible="paletteOpen" />
  </div>
</template>

<script setup lang="ts">
import { useToast } from 'primevue/usetoast'

const { t } = useI18n()
const route = useRoute()
const toast = useToast()
const navOpen = ref(false)
const paletteOpen = ref(false)
const scrollLock = useScrollLock(import.meta.client ? document.body : null)
const permissionCatalog = usePermissionCatalog()

onMounted(() => permissionCatalog.load())

watch(navOpen, (open) => (scrollLock.value = open))

watch(
  () => route.fullPath,
  () => {
    navOpen.value = false
    toast.removeAllGroups()
  },
)

onKeyStroke(
  (event) => (event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'k',
  (event) => {
    event.preventDefault()
    paletteOpen.value = true
  },
)
</script>

<style scoped>
.shell {
  display: grid;
  grid-template-columns: var(--u-rail-w) minmax(0, 1fr);
  min-height: 100vh;
  padding: var(--u-frame-inset) var(--u-frame-inset) var(--u-frame-inset) 0;
  background: var(--u-shell);
}

.shell__field {
  min-width: 0;
  min-height: calc(100vh - var(--u-frame-inset) * 2);
  display: flex;
  flex-direction: column;
  background: var(--u-canvas);
  border-radius: var(--u-r-frame);
}

.shell__page {
  flex: 1;
  min-width: 0;
  display: flex;
  flex-direction: column;
  padding: 24px 28px 40px;
}

.shell__topbar,
.shell__scrim {
  display: none;
}

@media (max-width: 900px) {
  .shell {
    grid-template-columns: minmax(0, 1fr);
    padding: 0;
  }

  .shell__rail {
    position: fixed;
    z-index: 60;
    inset: 0 auto 0 0;
    width: min(300px, 86vw);
    height: 100dvh;
    padding-top: 12px;
    background: var(--u-shell);
    box-shadow: var(--u-shadow-dialog);
    transform: translateX(-100%);
    transition: transform var(--u-dur-slow) var(--u-ease);
  }

  .shell.is-nav-open .shell__rail {
    transform: none;
  }

  .shell__scrim {
    display: block;
    position: fixed;
    z-index: 55;
    inset: 0;
    background: var(--p-mask-background);
  }

  .shell__field {
    min-height: 100dvh;
    border-radius: 0;
  }

  .shell__page {
    padding: 16px 14px 40px;
  }

  .shell__topbar {
    position: sticky;
    top: 0;
    z-index: 30;
    display: flex;
    align-items: center;
    gap: 6px;
    height: 56px;
    padding: 0 8px;
    background: var(--u-shell);
  }

  .shell__topbar :deep(.p-button) {
    color: var(--u-shell-ink);
  }

  .shell__topbar-brand {
    display: flex;
    align-items: center;
    gap: 8px;
    margin-right: auto;
    color: var(--u-shell-strong);
    font-weight: 650;
    text-decoration: none;
  }
}
</style>
