<template>
  <aside class="shell-rail" :aria-label="t('footer.navigation')">
    <NuxtLink to="/" class="shell-rail__brand">
      <img src="/logo.png" alt="" width="28" height="28" />
      <span>
        UnicoreCMS
        <small>{{ t('admin.panel_caption') }}</small>
      </span>
    </NuxtLink>

    <button type="button" class="shell-rail__search" @click="emit('search')">
      <i class="pi pi-search" aria-hidden="true" />
      {{ t('admin.search_short') }}
      <kbd>Ctrl K</kbd>
    </button>

    <nav class="shell-rail__nav">
      <ShellRailGroup
        v-for="group in groups"
        :key="group.id"
        :label="group.label && t(group.label)"
        :open="!group.label || isOpen(group)"
        @toggle="toggle(group.id)"
      >
        <ShellRailLink
          v-for="item in group.items"
          :key="item.to"
          :to="item.to"
          :icon="item.icon"
          :label="t(item.label)"
          :active="isRouteActive(route.path, item.to)"
          @click="emit('navigate')"
        />
      </ShellRailGroup>
    </nav>

    <div class="shell-rail__foot">
      <a class="shell-rail__site" :href="siteUrl" target="_blank" rel="noopener">
        <i class="pi pi-external-link" aria-hidden="true" />
        {{ t('admin.open_site') }}
      </a>
      <ShellUser />
    </div>
  </aside>
</template>

<script setup lang="ts">
import type { NavGroup } from '~/constants/navigation'
import { isRouteActive, useNavigation } from '~/composables/useNavigation'
import { RAIL_COLLAPSED_KEY } from '~/constants/appearance'

const emit = defineEmits<{ search: []; navigate: [] }>()

const { t } = useI18n()
const route = useRoute()
const groups = useNavigation()
const siteUrl = useRuntimeConfig().public.baseurl
const collapsed = useLocalStorage<string[]>(RAIL_COLLAPSED_KEY, [])

const containsActive = (group: NavGroup) => group.items.some((item) => isRouteActive(route.path, item.to))

const isOpen = (group: NavGroup) => containsActive(group) || !collapsed.value.includes(group.id)

function toggle(id: string) {
  collapsed.value = collapsed.value.includes(id) ? collapsed.value.filter((value) => value !== id) : [...collapsed.value, id]
}
</script>

<style scoped>
.shell-rail {
  position: sticky;
  top: var(--u-frame-inset);
  height: calc(100vh - var(--u-frame-inset) * 2);
  display: flex;
  flex-direction: column;
  min-height: 0;
  padding: 4px 0 0 16px;
  color: var(--u-shell-ink);
}

.shell-rail__brand {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 4px 8px 16px;
  color: var(--u-shell-strong);
  font-weight: 650;
  font-size: 15px;
  text-decoration: none;
}

.shell-rail__brand small {
  display: block;
  font-size: var(--u-t-xs);
  font-weight: 400;
  color: var(--u-shell-mute);
}

.shell-rail__search {
  display: flex;
  align-items: center;
  gap: 8px;
  height: var(--u-h-md);
  margin: 0 16px 8px 0;
  padding: 0 10px;
  border-radius: var(--u-r-control);
  border: 1px solid var(--u-shell-line);
  background: var(--u-shell-raised);
  color: var(--u-shell-mute);
  font: 400 var(--u-t-sm) / 1 var(--u-font);
  cursor: pointer;
  transition:
    border-color var(--u-dur) var(--u-ease),
    color var(--u-dur) var(--u-ease);
}

.shell-rail__search:hover {
  border-color: var(--u-shell-mute);
  color: var(--u-shell-ink);
}

.shell-rail__search kbd {
  margin-left: auto;
  white-space: nowrap;
  font-size: 11px;
  padding: 2px 6px;
  border-radius: 5px;
  border: 1px solid var(--u-shell-line);
  color: var(--u-shell-ink);
}

.shell-rail__nav {
  flex: 1;
  min-height: 0;
  overflow-x: hidden;
  overflow-y: auto;
  padding: 4px 0 12px;
  scrollbar-color: var(--u-shell-line) transparent;
}

.shell-rail__foot {
  display: flex;
  flex-direction: column;
  gap: 2px;
  margin-right: 16px;
  padding: 10px 0 2px;
  border-top: 1px solid var(--u-shell-line);
}

.shell-rail__site {
  display: flex;
  align-items: center;
  gap: 10px;
  height: 34px;
  padding: 0 10px;
  border-radius: var(--u-r-control);
  color: var(--u-shell-ink);
  text-decoration: none;
  transition: background var(--u-dur) var(--u-ease);
}

.shell-rail__site:hover {
  background: var(--u-shell-raised);
  text-decoration: none;
}

.shell-rail__site i {
  width: 18px;
  text-align: center;
  color: var(--u-shell-mute);
}
</style>
