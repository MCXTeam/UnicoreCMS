<template>
  <div class="roles">
    <UPageHeader :count="loaded ? roles.length : undefined">
      <template #actions>
        <UCan perm="panel.roles.create">
          <Button :label="t('admin.create')" icon="pi pi-plus" @click="openDialog()" />
        </UCan>
      </template>
    </UPageHeader>

    <UPanel flush>
      <UToolbar>
        <USearch v-model="search" />
      </UToolbar>
      <DataTable :value="filtered" :loading="loading" :rows="ROLES_PAGE_SIZE" :paginator="filtered.length > ROLES_PAGE_SIZE" dataKey="id">
        <template #empty>
          <UTableState icon="pi pi-id-card" v-bind="stateBindings" />
        </template>
        <Column field="id" header="ID" sortable>
          <template #body="{ data }"
            ><span class="u-mono">{{ data.id }}</span></template
          >
        </Column>
        <Column field="name" :header="t('admin.name')" sortable>
          <template #body="{ data }">
            <span class="roles__name">
              <span>{{ data.name }}</span>
              <UPill v-if="data.important" tone="info" :label="t('admin.role_edit_only')" />
            </span>
          </template>
        </Column>
        <Column :header="t('admin.role_appearance')">
          <template #body="{ data }">
            <RolesBadge v-if="data.badge" :role="data" />
            <span v-else-if="data.color" :style="roleNameStyle(data)">{{ t('admin.role_preview_username') }}</span>
            <span v-else class="u-muted">—</span>
          </template>
        </Column>
        <Column field="priority" :header="t('admin.priority')" sortable>
          <template #body="{ data }"
            ><span class="u-num">{{ data.priority }}</span></template
          >
        </Column>
        <Column headerStyle="width: 1%">
          <template #body="{ data }">
            <URowActions :actions="actionsFor(data)" :moreLabel="t('admin.more_actions')" />
          </template>
        </Column>
      </DataTable>
    </UPanel>

    <RolesDialog v-model:visible="dialog" :source="source" :saving="saving" :create="create" :update="update" @imageChanged="load" />
  </div>
</template>

<script setup lang="ts">
import { roleNameStyle } from 'unicore-common/roles'
import { QUERY_KEYS } from '~/constants/query-actions'
import type { RowAction } from '~/types/ui'
import type { RoleRow } from '~/types/roles'

const ROLES_PAGE_SIZE = 50

const { t } = useI18n()
const { can } = usePermissions()
const search = ref('')
const { roles, loading, loaded, stateBindings, saving, load, create, update, remove } = useRoleAdmin(search)

const dialog = ref(false)
const editingId = ref<string | null>(null)

const source = computed(() => roles.value.find((role) => role.id === editingId.value) ?? null)

const filtered = computed(() => {
  const query = search.value.trim().toLowerCase()

  return query ? roles.value.filter((role) => `${role.id} ${role.name}`.toLowerCase().includes(query)) : roles.value
})

function openDialog(role: RoleRow | null = null) {
  editingId.value = role?.id ?? null
  dialog.value = true
}

function actionsFor(role: RoleRow): RowAction[] {
  return [
    {
      key: 'edit',
      inline: true,
      label: t('admin.edit'),
      icon: 'pi pi-pencil',
      perm: 'panel.roles.update',
      allowed: role.grantable,
      command: () => openDialog(role),
    },
    {
      key: 'delete',
      label: t('admin.delete'),
      icon: 'pi pi-trash',
      danger: true,
      perm: 'panel.roles.delete',
      allowed: role.grantable && !role.important,
      command: () => remove(role.id),
    },
  ]
}

function openFromQuery(id: string) {
  const role = roles.value.find((row) => row.id === id)
  if (!role?.grantable || !can('panel.roles.update')) return false
  openDialog(role)
}

useQueryAction(QUERY_KEYS.edit, openFromQuery, loaded)

onMounted(load)
</script>

<style scoped>
.roles {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.roles__name {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  font-weight: 600;
}
</style>
