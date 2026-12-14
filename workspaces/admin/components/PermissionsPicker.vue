<template>
  <div class="field permissions">
    <label v-if="label" class="flex align-items-center gap-1">
      <span>{{ label }}<span v-if="required" class="p-error"> *</span></span>
      <i v-tooltip.right="$t('admin.permissions_hint')" class="pi pi-question-circle text-color-secondary" />
      <FieldLock :allowed="!disabled" />
      <span v-if="loaded && !failed" class="permissions__group-count">{{ enabledCount }} / {{ entries.length }}</span>
    </label>

    <IconField class="permissions__search">
      <InputIcon class="pi pi-search" />
      <InputText v-model="query" :placeholder="$t('admin.permissions_search')" :disabled="disabled" />
    </IconField>

    <div class="permissions__list">
      <div v-for="group in visibleGroups" :key="group.group" class="permissions__group">
        <div class="permissions__group-head">
          <Checkbox
            :binary="true"
            :modelValue="groupState(group).all"
            :indeterminate="groupState(group).some"
            :disabled="disabled || !controlled(group).length"
            @update:modelValue="toggleGroup(group)"
          />
          <span class="permissions__group-name">{{ group.label }}</span>
          <span class="permissions__group-count">{{ groupState(group).enabled }} / {{ groupState(group).total }}</span>
        </div>

        <div class="permissions__rows">
          <div
            v-for="entry in group.permissions"
            :key="entry.key"
            class="permissions__row"
            :class="{ 'permissions__row--locked': locked(entry) }"
          >
            <Checkbox
              :binary="true"
              :modelValue="isOn(entry.key)"
              :disabled="disabled || locked(entry)"
              @update:modelValue="toggle(entry.key)"
            />
            <span class="permissions__name" :class="{ 'permissions__name--covered': isCovered(entry.key) }">
              {{ label_(entry.key) }}
            </span>
            <i v-if="hint_(entry.key)" v-tooltip.right="hint_(entry.key)" class="pi pi-question-circle text-color-secondary" />
            <i v-if="locked(entry)" v-tooltip.right="$t('admin.permission_locked_hint')" class="pi pi-lock permissions__lock" />
            <Tag v-if="entry.danger" severity="warn" :value="$t('admin.permission_danger')" v-tooltip.top="$t('admin.permission_danger_hint')" />
            <Tag
              v-else-if="entry.granted"
              severity="info"
              :value="$t('admin.permission_granted')"
              v-tooltip.top="$t('admin.permission_granted_hint')"
            />
            <Tag v-else-if="isCovered(entry.key)" severity="secondary" :value="$t('admin.permission_covered')" />
            <button
              v-if="entry.scope && isOn(entry.key)"
              type="button"
              class="permissions__scope"
              :disabled="disabled"
              :aria-label="`${$t('punishments.scope')}: ${label_(entry.key)}`"
              v-tooltip.top="scopeHint(entry.key)"
              @click="openScope($event, entry.key)"
            >
              <Tag v-if="scopeValue(entry.key).length" severity="info" icon="pi pi-server" :value="scopeLabel(entry.key)" />
              <i v-else class="pi pi-server permissions__scope-icon" />
            </button>
          </div>
        </div>
      </div>

      <Popover ref="scopePanel">
        <div class="permissions__servers">
          <span class="permissions__servers-title">{{ $t(active.startsWith('panel.punishments.') ? 'punishments.scope' : 'admin.permission_servers') }}</span>
          <label class="permissions__servers-row">
            <Checkbox :binary="true" :modelValue="!scopeValue(active).length" @update:modelValue="setScope(active, [])" />
            <span>{{ $t('admin.permission_servers_all') }}</span>
          </label>
          <label v-for="server in scopeOptions(active)" :key="server.id" class="permissions__servers-row">
            <Checkbox :binary="true" :modelValue="scopeChecked(active, server.id)" @update:modelValue="toggleScope(server.id)" />
            <span>{{ server.name || (server.labelKey ? $t(server.labelKey) : server.id) }}</span>
          </label>
        </div>
      </Popover>

      <p v-if="failed" class="permissions__empty">
        {{ $t('admin.permissions_failed') }}
        <Button :label="$t('admin.retry')" link size="small" @click="load(true)" />
      </p>
      <p v-else-if="!loaded" class="permissions__empty">{{ $t('admin.permissions_loading') }}</p>
      <p v-else-if="!visibleGroups.length" class="permissions__empty">{{ $t('admin.permissions_empty') }}</p>
    </div>

    <p v-if="loaded && !failed && hasLocked" class="permissions__note"><i class="pi pi-lock" /> {{ $t('admin.permission_locked_note') }}</p>

    <small v-show="error" class="p-error">{{ error }}</small>
  </div>
</template>

<script setup lang="ts">
import type { PermissionCatalogEntry } from 'unicore-common/permissions'
import { denyTarget, isDenyPattern, isPlayerPermission, longestScope, permissionMatches, satisfiesPermission } from 'unicore-common/permissions'
import { usePermissionCatalog, type PermissionGroupView } from '~/composables/usePermissionCatalog'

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

const { $t } = useNuxtApp()
const { groups, servers, punishments, loaded, failed, load, label: label_, hint: hint_ } = usePermissionCatalog()

const query = ref('')
const active = ref('')
const scopePanel = ref()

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

const scoped = computed(() =>
  groups.value
    .flatMap((group) => group.permissions)
    .filter((entry) => entry.scope)
    .map((entry) => entry.key),
)

const allowed = computed<PermissionGroupView[]>(() =>
  groups.value
    .map((group) => ({
      ...group,
      permissions: group.permissions.filter(
        (entry) => !props.only || (props.only === 'player') === isPlayerPermission(entry.key),
      ),
    }))
    .filter((group) => group.permissions.length),
)

const visibleGroups = computed<PermissionGroupView[]>(() => {
  const search = query.value.trim().toLowerCase()

  if (!search) return allowed.value

  return allowed.value
    .map((group) => ({
      ...group,
      permissions: group.permissions.filter(
        (entry) => entry.key.toLowerCase().includes(search) || label_(entry.key).toLowerCase().includes(search),
      ),
    }))
    .filter((group) => group.permissions.length)
})

const known = computed(() => new Set(groups.value.flatMap((group) => group.permissions).map((entry) => entry.key)))

const entries = computed(() => allowed.value.flatMap((group) => group.permissions))
const enabledCount = computed(() => entries.value.filter((entry) => isOn(entry.key)).length)
const hasLocked = computed(() => allowed.value.some((group) => group.permissions.some(locked)))

const grantableKeys = computed(
  () => new Set(groups.value.flatMap((group) => group.permissions).filter((entry) => !locked(entry)).map((entry) => entry.key)),
)

function locked(entry: PermissionCatalogEntry): boolean {
  return entry.grantable === false
}

const granted = computed(
  () => new Set(groups.value.flatMap((group) => group.permissions).filter((entry) => entry.granted).map((entry) => entry.key)),
)

function scopeBase(key: string): string | null {
  if (known.value.has(key)) return null

  return longestScope(key, scoped.value)
}

function isExplicit(key: string): boolean {
  return patterns.value.includes(key) || patterns.value.some((pattern) => scopeBase(pattern) === key)
}

function isDefault(key: string): boolean {
  return granted.value.has(key)
}

function isDenied(key: string): boolean {
  return patterns.value.some((pattern) => isDenyPattern(pattern) && permissionMatches(key, denyTarget(pattern)))
}

function isOn(key: string): boolean {
  if (isDefault(key)) return !isDenied(key)

  return isExplicit(key) || satisfiesPermission(patterns.value, key)
}

function isCovered(key: string): boolean {
  return !isExplicit(key) && satisfiesPermission(patterns.value, key)
}

function apply(next: string[]) {
  emit('update:modelValue', next)
}

function toggle(key: string) {
  if (props.disabled) return
  if (!grantableKeys.value.has(key)) return

  if (isOn(key)) {
    const next = patterns.value.filter((pattern) => pattern !== key && scopeBase(pattern) !== key)

    if (isDefault(key) || satisfiesPermission(next, key)) next.push(`!${key}`)

    apply(next)

    return
  }

  const next = patterns.value.filter((pattern) => pattern !== `!${key}`)

  if (!isDefault(key) && !satisfiesPermission(next, key)) next.push(key)

  apply(next)
}

function fullGroup(group: PermissionGroupView): PermissionGroupView {
  return allowed.value.find((item) => item.group === group.group) || group
}

function controlled(group: PermissionGroupView): PermissionCatalogEntry[] {
  const permissions = fullGroup(group).permissions.filter((entry) => !locked(entry))
  const grantable = permissions.filter((entry) => !entry.danger)

  return grantable.length ? grantable : permissions
}

function groupState(group: PermissionGroupView) {
  const permissions = fullGroup(group).permissions
  const managed = controlled(group)
  const enabled = permissions.filter((entry) => isOn(entry.key)).length
  const all = managed.length > 0 && managed.every((entry) => isOn(entry.key))

  return { total: permissions.length, enabled, all, some: !all && enabled > 0 }
}

function toggleGroup(group: PermissionGroupView) {
  const turnOn = !groupState(group).all

  let next = [...patterns.value]

  for (const entry of controlled(group)) {
    next = next.filter((pattern) => pattern !== entry.key && pattern !== `!${entry.key}` && scopeBase(pattern) !== entry.key)

    if (turnOn) next.push(entry.key)
    else if (satisfiesPermission(next, entry.key)) next.push(`!${entry.key}`)
  }

  apply(next)
}

function scopeValue(key: string): string[] {
  return patterns.value.filter((pattern) => scopeBase(pattern) === key).map((pattern) => pattern.slice(key.length + 1))
}

function scopeOptions(key: string) {
  return key.startsWith('panel.punishments.') ? punishments.value.filter((scope) => scope.id !== 'account' || /\.(sale|purchases)$/.test(key)) : servers.value
}

function scopeLabel(key: string): string {
  const ids = scopeValue(key)

  if (ids.length === 1) { const option = scopeOptions(key).find((scope) => scope.id === ids[0]); return option?.name || (option?.labelKey ? $t(option.labelKey) : ids[0]) }

  return `${ids.length} / ${scopeOptions(key).length}`
}

function scopeHint(key: string): string {
  const ids = scopeValue(key)

  if (!ids.length) return $t('admin.permission_servers_all')

  return ids.map((id) => { const option = scopeOptions(key).find((scope) => scope.id === id); return option?.name || (option?.labelKey ? $t(option.labelKey) : id) }).join(', ')
}

function scopeChecked(key: string, id: string): boolean {
  const ids = scopeValue(key)

  return !ids.length || ids.includes(id)
}

function openScope(event: Event, key: string) {
  if (props.disabled) return

  active.value = key
  scopePanel.value?.toggle(event)
}

function toggleScope(id: string) {
  const key = active.value
  const all = scopeOptions(key).map((server) => server.id)
  const current = scopeValue(key).length ? scopeValue(key) : all
  const next = current.includes(id) ? current.filter((item) => item !== id) : [...current, id]

  if (!next.length) {
    toggle(key)
    scopePanel.value?.hide()

    return
  }

  setScope(key, !key.startsWith('panel.punishments.') && next.length === all.length ? [] : next)
}

function setScope(key: string, ids: string[]) {
  const next = patterns.value.filter((pattern) => pattern !== key && scopeBase(pattern) !== key)

  if (!ids.length) next.push(key)
  else next.push(...ids.map((id) => `${key}.${id}`))

  apply(next)
}
</script>

<style scoped>
.permissions__search {
  display: block;
  margin-bottom: 0.75rem;
}
.permissions__search :deep(input) {
  width: 100%;
}
.permissions__list {
  max-height: 22rem;
  overflow: auto;
  border: 1px solid var(--p-content-border-color);
  border-radius: var(--p-content-border-radius);
  padding: 0.5rem 0.75rem;
}
.permissions__group + .permissions__group {
  margin-top: 1rem;
}
.permissions__group-head {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  padding-bottom: 0.35rem;
  border-bottom: 1px solid var(--p-content-border-color);
}
.permissions__group-name {
  font-weight: 600;
}
.permissions__group-count {
  margin-left: auto;
  color: var(--p-text-muted-color);
  font-variant-numeric: tabular-nums;
}
.permissions__rows {
  display: flex;
  flex-direction: column;
  gap: 0.35rem;
  padding-top: 0.5rem;
}
.permissions__name, .permissions__group-name {
  min-width: 0;
  overflow-wrap: anywhere;
}
.permissions__group-count { white-space: nowrap; }
.permissions__row {
  flex-wrap: wrap;
  padding-block: var(--ui-space-1);
  display: flex;
  align-items: center;
  gap: 0.5rem;
}
.permissions__row--locked .permissions__name {
  color: var(--p-text-muted-color);
}
.permissions__lock {
  color: var(--p-text-muted-color);
  font-size: 0.8rem;
}
.permissions__note {
  display: flex;
  align-items: center;
  gap: 0.4rem;
  margin: 0.75rem 0 0;
  color: var(--p-text-muted-color);
  font-size: 0.85rem;
}
.permissions__name--covered {
  color: var(--p-text-muted-color);
}
.permissions__scope {
  display: inline-flex;
  align-items: center;
  margin-left: auto;
  padding: 0;
  border: none;
  background: none;
  font: inherit;
  cursor: pointer;
}
.permissions__scope:disabled {
  cursor: default;
}
.permissions__scope :deep(.p-tag) {
  cursor: inherit;
}
.permissions__scope-icon {
  color: var(--p-text-muted-color);
  transition: color 0.15s;
}
.permissions__scope:hover:not(:disabled) .permissions__scope-icon {
  color: var(--p-primary-color);
}
.permissions__servers {
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
  min-width: 13rem;
}
.permissions__servers-title {
  color: var(--p-text-muted-color);
  font-size: 0.8rem;
  text-transform: uppercase;
  letter-spacing: 0.03em;
}
.permissions__servers-row {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  cursor: pointer;
}
.permissions__empty {
  margin: 0;
  color: var(--p-text-muted-color);
}
</style>
