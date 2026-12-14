<template>
  <div class="u-row-actions">
    <template v-for="action in inline" :key="action.key">
      <Button
        v-if="action.to"
        as="router-link"
        :to="action.to"
        :icon="action.icon"
        text
        severity="secondary"
        size="small"
        :aria-label="action.label"
        v-tooltip.top="action.label"
      />
      <Button v-else :icon="action.icon" text severity="secondary" size="small" :aria-label="action.label" v-tooltip.top="action.label" @click="action.command?.()" />
    </template>
    <template v-if="overflow.length">
      <Button icon="pi pi-ellipsis-h" text severity="secondary" size="small" :aria-label="moreLabel" aria-haspopup="menu" :aria-controls="menuId" @click="menu?.toggle($event)" />
      <Menu :id="menuId" ref="menu" :model="menuModel" popup />
    </template>
  </div>
</template>

<script setup lang="ts">
import type { MenuItem } from 'primevue/menuitem'
import { usePermissions, type AccessRequirement } from '~/composables/useAccess'

export interface RowAction {
  key: string
  label: string
  icon: string
  to?: string
  command?: () => unknown
  perm?: AccessRequirement
  allowed?: boolean
  inline?: boolean
  danger?: boolean
}

const props = defineProps<{ actions: RowAction[]; moreLabel: string }>()

const { can } = usePermissions()
const menu = ref()
const menuId = useId()

const visible = computed(() => props.actions.filter((action) => action.allowed !== false && (!action.perm || can(action.perm))))
const inline = computed(() => visible.value.filter((action) => action.inline))
const overflow = computed(() => visible.value.filter((action) => !action.inline))

const menuModel = computed<MenuItem[]>(() =>
  overflow.value.map((action) => ({
    label: action.label,
    icon: action.icon,
    class: action.danger ? 'is-danger' : undefined,
    command: action.to ? () => navigateTo(action.to) : () => action.command?.(),
  })),
)
</script>

<style scoped>
.u-row-actions {
  display: inline-flex;
  align-items: center;
  justify-content: flex-end;
  gap: 2px;
}
</style>
