<template>
  <UCollapse :title="label" :meta="`${state.enabled} / ${state.total}`" :modelValue="open" @update:modelValue="emit('update:open', $event)">
    <template #end>
      <Checkbox
        binary
        :modelValue="state.all"
        :indeterminate="state.some"
        :disabled="disabled || !state.managed"
        :aria-label="t(state.all ? 'admin.permissions_group_clear' : 'admin.permissions_group_select')"
        v-tooltip.top="t(state.all ? 'admin.permissions_group_clear' : 'admin.permissions_group_select')"
        @update:modelValue="emit('toggle-group')"
      />
    </template>
    <ul class="permission-group__rows">
      <li v-for="row in rows" :key="row.entry.key" class="permission-group__row" :class="{ 'is-locked': row.locked, 'is-on': row.on }">
        <Checkbox
          binary
          :inputId="`${idPrefix}-${row.entry.key}`"
          :modelValue="row.on"
          :disabled="disabled || row.locked"
          @update:modelValue="emit('toggle', row.entry.key)"
        />
        <label :for="`${idPrefix}-${row.entry.key}`" class="permission-group__text">
          <span class="permission-group__name" :class="{ 'is-covered': row.covered }">{{ permissionLabel(row.entry.key) }}</span>
          <span class="permission-group__key u-mono">{{ row.entry.key }}</span>
        </label>
        <span class="permission-group__marks">
          <i
            v-if="permissionHint(row.entry.key)"
            v-tooltip.left="permissionHint(row.entry.key)"
            class="pi pi-info-circle permission-group__info"
            tabindex="0"
            role="img"
            :aria-label="permissionHint(row.entry.key)"
          />
          <i
            v-if="row.locked"
            v-tooltip.left="t('admin.access_requires', { permission: permissionLabel(row.entry.key) })"
            class="pi pi-lock permission-group__info"
            tabindex="0"
            role="img"
            :aria-label="t('admin.access_requires', { permission: permissionLabel(row.entry.key) })"
          />
          <UPill v-if="row.entry.danger" tone="wait" icon="pi pi-exclamation-triangle" v-tooltip.left="t('admin.permission_danger_hint')">{{
            t('admin.permission_danger')
          }}</UPill>
          <UPill v-else-if="row.entry.granted" tone="info" v-tooltip.left="t('admin.permission_granted_hint')">{{
            t('admin.permission_granted')
          }}</UPill>
          <UPill v-else-if="row.covered" tone="off">{{ t('admin.permission_covered') }}</UPill>
          <Transition name="u-fade">
            <Button
              v-if="row.scope"
              type="button"
              text
              size="small"
              severity="secondary"
              icon="pi pi-server"
              :label="row.scope.label"
              :disabled="disabled"
              :aria-label="`${row.scope.title}: ${permissionLabel(row.entry.key)}`"
              v-tooltip.left="row.scope.hint"
              @click="emit('scope', $event, row.entry.key)"
            />
          </Transition>
        </span>
      </li>
    </ul>
  </UCollapse>
</template>

<script setup lang="ts">
import { usePermissionCatalog } from '~/composables/usePermissionCatalog'
import type { PermissionGroupState, PermissionRowView } from '~/types/permissions'

defineProps<{ label: string; state: PermissionGroupState; rows: PermissionRowView[]; open: boolean; disabled: boolean; idPrefix: string }>()

const emit = defineEmits<{
  'update:open': [open: boolean]
  toggle: [key: string]
  'toggle-group': []
  scope: [event: Event, key: string]
}>()

const { t } = useI18n()
const { label: permissionLabel, hint: permissionHint } = usePermissionCatalog()
</script>

<style scoped>
.permission-group__rows {
  display: flex;
  flex-direction: column;
  gap: 2px;
  margin: 0;
  padding: 0;
  list-style: none;
}

.permission-group__row {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 4px 12px;
  min-width: 0;
  padding: 6px 8px;
  border-radius: var(--u-r-inner);
  transition: background var(--u-dur-fast) var(--u-ease);
}

.permission-group__row:hover {
  background: var(--u-panel-hover);
}

.permission-group__text {
  display: flex;
  flex: 1 1 160px;
  flex-direction: column;
  gap: 2px;
  min-width: 0;
  cursor: pointer;
}

.permission-group__row.is-locked .permission-group__text {
  cursor: default;
}

.permission-group__name {
  font-size: var(--u-t-sm);
  font-weight: 500;
  color: var(--u-ink);
  overflow-wrap: anywhere;
  transition: color var(--u-dur) var(--u-ease);
}

.permission-group__name.is-covered,
.permission-group__row.is-locked .permission-group__name {
  color: var(--u-ink-2);
}

.permission-group__key {
  color: var(--u-ink-3);
  font-size: var(--u-t-xs);
  overflow-wrap: anywhere;
}

.permission-group__marks {
  display: flex;
  flex: none;
  align-items: center;
  flex-wrap: wrap;
  justify-content: flex-end;
  gap: 8px;
  margin-left: auto;
}

.permission-group__info {
  border-radius: var(--u-r-tag);
  color: var(--u-ink-3);
  font-size: 13px;
  cursor: help;
}
</style>
