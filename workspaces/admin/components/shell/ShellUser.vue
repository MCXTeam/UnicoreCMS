<template>
  <div class="shell-user">
    <button
      type="button"
      class="shell-user__trigger"
      aria-haspopup="menu"
      :aria-controls="menuId"
      @click="menu?.toggle($event)"
    >
      <SkinView2D class="shell-user__head" :width="28" :height="28" :skin="user?.skin" />
      <span class="shell-user__name">
        {{ user?.username }}
        <small>{{ roleLabel }}</small>
      </span>
      <i class="pi pi-ellipsis-v" aria-hidden="true" />
    </button>
    <Menu :id="menuId" ref="menu" :model="items" popup class="shell-user__menu" />
  </div>
</template>

<script setup lang="ts">
import { playerPath } from '~/utils/players'
import type { MenuItem } from 'primevue/menuitem'
import { useAuthStore } from '~/stores/auth'
import { useLocale, useLocales } from '~/composables/useLocale'
import { COLOR_MODES } from '~/constants/appearance'

const { t, setLocale } = useI18n()
const auth = useAuthStore()
const colorMode = useColorMode()
const locales = useLocales()
const locale = useLocale()
const menu = ref()
const menuId = useId()

const user = computed(() => auth.user)

const roleLabel = computed(() => {
  if (auth.user?.superuser) return t('admin.superuser')
  return auth.user?.roles?.[0]?.name || t('admin.role_admin')
})

const checked = (active: boolean) => (active ? 'pi pi-check' : 'pi pi-fw')

const items = computed<MenuItem[]>(() => [
  { label: t('admin.profile'), icon: 'pi pi-user', command: () => auth.user && navigateTo(playerPath(auth.user.uuid)) },
  { separator: true },
  ...COLOR_MODES.map((mode) => ({
    label: t(mode.label),
    icon: checked(colorMode.preference === mode.value),
    command: () => (colorMode.preference = mode.value),
  })),
  ...(locales.value.length > 1
    ? [
        { separator: true },
        ...locales.value.map((option) => ({
          label: option.name,
          icon: checked(locale.value === option.code),
          command: () => setLocale(option.code),
        })),
      ]
    : []),
  { separator: true },
  { label: t('admin.logout'), icon: 'pi pi-sign-out', class: 'is-danger', command: logout },
])

async function logout() {
  await auth.logout()
  await navigateTo('/login')
}
</script>

<style scoped>
.shell-user__trigger {
  display: flex;
  align-items: center;
  gap: 10px;
  width: 100%;
  padding: 6px 8px;
  border: 0;
  border-radius: var(--u-r-control);
  background: none;
  color: var(--u-shell-strong);
  text-align: left;
  cursor: pointer;
  transition: background var(--u-dur) var(--u-ease);
}

.shell-user__trigger:hover {
  background: var(--u-shell-raised);
}

.shell-user__head {
  flex: none;
  width: 28px;
  height: 28px;
  border-radius: var(--u-r-inner);
  overflow: hidden;
  image-rendering: pixelated;
  background: var(--u-shell-raised);
}

.shell-user__name {
  min-width: 0;
  font-size: var(--u-t-md);
  font-weight: 550;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.shell-user__name small {
  display: block;
  font-size: var(--u-t-xs);
  font-weight: 400;
  color: var(--u-shell-mute);
}

.shell-user__trigger > i {
  margin-left: auto;
  color: var(--u-shell-mute);
}
</style>
