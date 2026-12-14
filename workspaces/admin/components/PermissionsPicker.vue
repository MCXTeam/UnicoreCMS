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
            <PermissionsGroup
              v-for="view in groupViews"
              :key="view.group.group"
              :label="view.group.label"
              :state="view.state"
              :rows="view.rows"
              :open="isOpen(view.group.group)"
              :disabled="disabled"
              :idPrefix="uid"
              @update:open="setOpen(view.group.group, $event)"
              @toggle="toggle"
              @toggle-group="toggleGroup(view.group)"
              @scope="openScope"
            />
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
import type { PermissionRowView } from '~/types/permissions'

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
const confirm = useConfirmAction()
const { groups, permissions, servers, punishments, loaded, failed, load, label: permissionLabel } = usePermissionCatalog()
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

const groupViews = computed(() =>
  visibleGroups.value.map((group) => ({
    group,
    state: state(group),
    rows: group.permissions.map<PermissionRowView>((entry) => {
      const on = isOn(entry.key)
      return {
        entry,
        on,
        covered: isCovered(entry.key),
        locked: selection.value.isLocked(entry),
        scope:
          entry.scope && on
            ? {
                label: scopeIds(entry.key).length ? scopeLabel(entry.key) : undefined,
                hint: scopeHint(entry.key),
                title: t(scopeTitleKey(entry.key)),
              }
            : null,
      }
    }),
  })),
)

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
async function toggleGroup(group: PermissionGroupView) {
  const entries = fullGroup(group)
  const risky = selection.value.groupState(patterns.value, entries).all ? [] : selection.value.dangerToEnable(patterns.value, entries)
  const choice = risky.length
    ? await confirm.choose({
        header: t('admin.permissions_danger_group_title'),
        message: t('admin.permissions_danger_group_message', { list: risky.map((entry) => permissionLabel(entry.key)).join(', ') }),
        acceptLabel: t('admin.permissions_danger_group_accept'),
        rejectLabel: t('admin.permissions_danger_group_reject'),
        danger: true,
      })
    : 'reject'
  if (choice === 'dismiss') return
  apply(selection.value.toggleGroup(patterns.value, entries, choice === 'accept'))
}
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
  letter-spacing: var(--u-tracking-caps);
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
