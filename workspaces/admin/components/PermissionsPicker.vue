<template>
  <UField :label="label" :required="required" :error="error" :disabled="disabled" class="permissions">
    <template v-if="label" #label-end>
      <i
        v-tooltip.right="t('admin.permissions_hint')"
        class="pi pi-question-circle permissions__help"
        tabindex="0"
        role="img"
        :aria-label="t('admin.permissions_hint')"
      />
    </template>

    <template #default="{ id }">
      <div class="permissions__tools">
        <USearch v-model="query" fluid :placeholder="t('admin.permissions_search_key')" :inputId="id" :disabled="disabled" />
        <Transition name="u-fade">
          <span v-if="loaded && !failed" class="permissions__total u-num">{{
            t('admin.permissions_total', { count: enabledCount, total: entries.length })
          }}</span>
        </Transition>
      </div>

      <div class="permissions__list">
        <Transition name="u-fade" mode="out-in">
          <div v-if="failed" key="failed" class="permissions__state">
            <UCallout tone="danger">
              <span>{{ t('admin.permissions_failed') }}</span>
              <Button :label="t('admin.retry')" icon="pi pi-refresh" text size="small" @click="load(true)" />
            </UCallout>
          </div>
          <div
            v-else-if="!loaded"
            key="loading"
            class="permissions__state permissions__skeleton"
            role="status"
            :aria-label="t('admin.permissions_loading')"
          >
            <USkeleton v-for="line in SKELETON_LINES" :key="line" height="40px" radius="var(--u-r-control)" />
          </div>
          <UEmpty v-else-if="!visibleGroups.length" key="empty" icon="pi pi-search" :title="t('admin.permissions_empty')" />
          <TransitionGroup v-else key="groups" name="u-list" tag="div" class="permissions__groups">
            <UCollapse
              v-for="group in visibleGroups"
              :key="group.group"
              :title="group.label"
              :meta="`${state(group).enabled} / ${state(group).total}`"
              :modelValue="isOpen(group.group)"
              @update:modelValue="setOpen(group.group, $event)"
            >
              <div class="permissions__bulk">
                <Button
                  type="button"
                  text
                  size="small"
                  severity="secondary"
                  :icon="state(group).all ? 'pi pi-minus-circle' : 'pi pi-check-circle'"
                  :label="t(state(group).all ? 'admin.permissions_group_clear' : 'admin.permissions_group_select')"
                  :disabled="disabled || !state(group).managed"
                  @click="toggleGroup(group)"
                />
              </div>
              <TransitionGroup name="u-list" tag="ul" class="permissions__rows">
                <li
                  v-for="entry in group.permissions"
                  :key="entry.key"
                  class="permissions__row"
                  :class="{ 'is-locked': selection.isLocked(entry), 'is-on': isOn(entry.key) }"
                >
                  <Checkbox
                    binary
                    :inputId="rowId(entry.key)"
                    :modelValue="isOn(entry.key)"
                    :disabled="disabled || selection.isLocked(entry)"
                    @update:modelValue="toggle(entry.key)"
                  />
                  <label :for="rowId(entry.key)" class="permissions__text">
                    <span class="permissions__name" :class="{ 'is-covered': isCovered(entry.key) }">{{ permissionLabel(entry.key) }}</span>
                    <span class="permissions__key u-mono">{{ entry.key }}</span>
                  </label>
                  <span class="permissions__marks">
                    <i
                      v-if="permissionHint(entry.key)"
                      v-tooltip.left="permissionHint(entry.key)"
                      class="pi pi-info-circle permissions__info"
                      tabindex="0"
                      role="img"
                      :aria-label="permissionHint(entry.key)"
                    />
                    <i
                      v-if="selection.isLocked(entry)"
                      v-tooltip.left="t('admin.access_requires', { permission: permissionLabel(entry.key) })"
                      class="pi pi-lock permissions__lock"
                      tabindex="0"
                      role="img"
                      :aria-label="t('admin.access_requires', { permission: permissionLabel(entry.key) })"
                    />
                    <UPill
                      v-if="entry.danger"
                      tone="wait"
                      icon="pi pi-exclamation-triangle"
                      v-tooltip.left="t('admin.permission_danger_hint')"
                      >{{ t('admin.permission_danger') }}</UPill
                    >
                    <UPill v-else-if="entry.granted" tone="info" v-tooltip.left="t('admin.permission_granted_hint')">{{
                      t('admin.permission_granted')
                    }}</UPill>
                    <UPill v-else-if="isCovered(entry.key)" tone="off">{{ t('admin.permission_covered') }}</UPill>
                    <Transition name="u-fade">
                      <Button
                        v-if="entry.scope && isOn(entry.key)"
                        type="button"
                        text
                        size="small"
                        severity="secondary"
                        icon="pi pi-server"
                        :label="scopeIds(entry.key).length ? scopeLabel(entry.key) : undefined"
                        :disabled="disabled"
                        :aria-label="`${t(scopeTitleKey(entry.key))}: ${permissionLabel(entry.key)}`"
                        v-tooltip.left="scopeHint(entry.key)"
                        @click="openScope($event, entry.key)"
                      />
                    </Transition>
                  </span>
                </li>
              </TransitionGroup>
            </UCollapse>
          </TransitionGroup>
        </Transition>
      </div>

      <Transition name="u-rise">
        <p v-if="loaded && !failed && hasLocked" class="permissions__note">
          <i class="pi pi-lock" aria-hidden="true" />{{ t('admin.permission_locked_note') }}
        </p>
      </Transition>

      <Popover ref="scopePanel">
        <div class="permissions__servers">
          <span class="permissions__servers-title">{{ t(scopeTitleKey(active)) }}</span>
          <label class="permissions__servers-row">
            <Checkbox binary :modelValue="!scopeIds(active).length" @update:modelValue="setScope(active, [])" />
            <span>{{ t('admin.permission_servers_all') }}</span>
          </label>
          <label v-for="server in scopeOptions(active)" :key="server.id" class="permissions__servers-row">
            <Checkbox binary :modelValue="scopeChecked(active, server.id)" @update:modelValue="toggleScope(server.id)" />
            <span>{{ scopeName(server) }}</span>
          </label>
        </div>
      </Popover>
    </template>
  </UField>
</template>

<script setup lang="ts">
import { isPlayerPermission } from 'unicore-common/permissions'
import { usePermissionCatalog, type PermissionGroupView, type PermissionScopeOption } from '~/composables/usePermissionCatalog'
import { createPermissionSelection, matchesPermissionQuery } from '~/utils/permission-selection'

const SKELETON_LINES = [0, 1, 2, 3]
const PUNISHMENT_PREFIX = 'panel.punishments.'
const ACCOUNT_SCOPE_ID = 'account'
const ACCOUNT_SCOPED_PERMISSION = /\.(sale|purchases)$/

const props = withDefaults(
  defineProps<{
    modelValue?: string[]
    label?: string
    required?: boolean
    error?: string
    disabled?: boolean
    only?: 'panel' | 'player'
  }>(),
  { modelValue: () => [], label: '', required: false, error: '', disabled: false, only: undefined },
)

const emit = defineEmits<{ 'update:modelValue': [string[]] }>()

const { t } = useI18n()
const {
  groups,
  permissions,
  servers,
  punishments,
  loaded,
  failed,
  load,
  label: permissionLabel,
  hint: permissionHint,
} = usePermissionCatalog()
const uid = useId()

const query = ref('')
const active = ref('')
const scopePanel = ref()
const openGroups = ref(new Set<string>())
const seeded = ref(false)

onMounted(() => {
  load()
})

watch(
  () => props.modelValue,
  () => {
    if (failed.value) load(true)
  },
)

const patterns = computed<string[]>(() => props.modelValue || [])

const selection = computed(() => createPermissionSelection(permissions.value))

const allowed = computed<PermissionGroupView[]>(() =>
  groups.value
    .map((group) => ({
      ...group,
      permissions: group.permissions.filter((entry) => !props.only || (props.only === 'player') === isPlayerPermission(entry.key)),
    }))
    .filter((group) => group.permissions.length),
)

const visibleGroups = computed<PermissionGroupView[]>(() =>
  allowed.value
    .map((group) => ({
      ...group,
      permissions: group.permissions.filter((entry) => matchesPermissionQuery(query.value, entry.key, permissionLabel(entry.key))),
    }))
    .filter((group) => group.permissions.length),
)

const entries = computed(() => allowed.value.flatMap((group) => group.permissions))
const enabledCount = computed(() => entries.value.filter((entry) => isOn(entry.key)).length)
const hasLocked = computed(() => entries.value.some(selection.value.isLocked))
const searching = computed(() => Boolean(query.value.trim()))

const rowId = (key: string) => `${uid}-${key}`
const isOn = (key: string) => selection.value.isOn(patterns.value, key)
const isCovered = (key: string) => selection.value.isCovered(patterns.value, key)
const scopeIds = (key: string) => selection.value.scopeIds(patterns.value, key)
watch(
  [loaded, allowed],
  () => {
    if (seeded.value || !loaded.value || !allowed.value.length) return

    seeded.value = true
    openGroups.value = new Set(
      allowed.value.filter((group) => group.permissions.some((entry) => isOn(entry.key))).map((group) => group.group),
    )
  },
  { immediate: true },
)

const fullGroup = (group: PermissionGroupView) => allowed.value.find((item) => item.group === group.group)?.permissions ?? group.permissions
const state = (group: PermissionGroupView) => selection.value.groupState(patterns.value, fullGroup(group))

const isOpen = (group: string) => searching.value || openGroups.value.has(group)

function setOpen(group: string, open: boolean) {
  if (searching.value) return

  const next = new Set(openGroups.value)

  if (open) next.add(group)
  else next.delete(group)

  openGroups.value = next
}

function apply(next: string[]) {
  if (props.disabled || next === patterns.value) return

  emit('update:modelValue', next)
}

const toggle = (key: string) => apply(selection.value.toggle(patterns.value, key))
const toggleGroup = (group: PermissionGroupView) => apply(selection.value.toggleGroup(patterns.value, fullGroup(group)))
const setScope = (key: string, ids: string[]) => apply(selection.value.setScope(patterns.value, key, ids))

const isPunishmentScope = (key: string) => key.startsWith(PUNISHMENT_PREFIX)
const scopeTitleKey = (key: string) => (isPunishmentScope(key) ? 'punishments.scope' : 'admin.permission_servers')

function scopeOptions(key: string): PermissionScopeOption[] {
  if (!isPunishmentScope(key)) return servers.value

  return punishments.value.filter((scope) => scope.id !== ACCOUNT_SCOPE_ID || ACCOUNT_SCOPED_PERMISSION.test(key))
}

const scopeName = (option: PermissionScopeOption) => option.name || (option.labelKey ? t(option.labelKey) : option.id)

function scopeNameById(key: string, id: string): string {
  const option = scopeOptions(key).find((scope) => scope.id === id)

  return option ? scopeName(option) : id
}

function scopeLabel(key: string): string {
  const ids = scopeIds(key)

  return ids.length === 1 ? scopeNameById(key, ids[0]) : `${ids.length} / ${scopeOptions(key).length}`
}

function scopeHint(key: string): string {
  const ids = scopeIds(key)

  return ids.length ? ids.map((id) => scopeNameById(key, id)).join(', ') : t('admin.permission_servers_all')
}

function scopeChecked(key: string, id: string): boolean {
  const ids = scopeIds(key)

  return !ids.length || ids.includes(id)
}

function openScope(event: Event, key: string) {
  if (props.disabled) return

  active.value = key
  scopePanel.value?.toggle(event)
}

function toggleScope(id: string) {
  const key = active.value
  const next = selection.value.toggleScopeId(
    patterns.value,
    key,
    id,
    scopeOptions(key).map((option) => option.id),
    !isPunishmentScope(key),
  )

  apply(next)

  if (!selection.value.isOn(next, key)) scopePanel.value?.hide()
}
</script>

<style scoped>
.permissions__help {
  color: var(--u-ink-3);
  font-size: 13px;
  cursor: help;
}

.permissions__tools {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 8px 12px;
}

.permissions__total {
  flex: none;
  color: var(--u-ink-2);
  font-size: var(--u-t-xs);
  white-space: nowrap;
}

.permissions__list {
  max-height: min(52vh, 26rem);
  overflow-y: auto;
  overscroll-behavior: contain;
}

.permissions__groups {
  position: relative;
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.permissions__state {
  padding: 4px 0;
}

.permissions__skeleton {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.permissions__bulk {
  display: flex;
  justify-content: flex-end;
  padding-bottom: 4px;
}

.permissions__rows {
  position: relative;
  display: flex;
  flex-direction: column;
  gap: 2px;
  margin: 0;
  padding: 0;
  list-style: none;
}

.permissions__row {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 4px 12px;
  min-width: 0;
  padding: 6px 8px;
  border-radius: var(--u-r-inner);
  transition: background var(--u-dur) var(--u-ease);
}

.permissions__row:hover {
  background: var(--u-panel-hover);
}

.permissions__text {
  display: flex;
  flex: 1 1 160px;
  flex-direction: column;
  gap: 1px;
  min-width: 0;
  cursor: pointer;
}

.permissions__row.is-locked .permissions__text {
  cursor: default;
}

.permissions__name {
  font-size: var(--u-t-sm);
  font-weight: 500;
  color: var(--u-ink);
  overflow-wrap: anywhere;
  transition: color var(--u-dur) var(--u-ease);
}

.permissions__name.is-covered,
.permissions__row.is-locked .permissions__name {
  color: var(--u-ink-2);
}

.permissions__key {
  color: var(--u-ink-3);
  font-size: var(--u-t-xs);
  overflow-wrap: anywhere;
}

.permissions__marks {
  display: flex;
  flex: none;
  align-items: center;
  flex-wrap: wrap;
  justify-content: flex-end;
  gap: 8px;
  margin-left: auto;
}

.permissions__info,
.permissions__lock {
  border-radius: 4px;
  color: var(--u-ink-3);
  font-size: 13px;
  cursor: help;
}

.permissions__note {
  display: flex;
  align-items: center;
  gap: 8px;
  color: var(--u-ink-2);
  font-size: var(--u-t-xs);
}

.permissions__servers {
  display: flex;
  flex-direction: column;
  gap: 8px;
  min-width: 208px;
}

.permissions__servers-title {
  color: var(--u-ink-2);
  font-size: var(--u-t-xs);
  letter-spacing: 0.03em;
  text-transform: uppercase;
}

.permissions__servers-row {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: var(--u-t-sm);
  cursor: pointer;
}
</style>
