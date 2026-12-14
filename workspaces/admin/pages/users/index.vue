<template>
  <div class="users">
    <UPageHeader :count="table.loaded.value ? table.total.value : undefined">
      <template #actions>
        <UCan perm="panel.users.create">
          <Button :label="t('admin.create')" icon="pi pi-plus" @click="creating = true" />
        </UCan>
      </template>
    </UPageHeader>

    <UPanel class="users__list" flush>
      <UToolbar>
        <USearch v-model="table.search.value" @search="table.applySearch()" />
        <Select
          class="users__sort"
          :modelValue="sortValue"
          :options="sortOptions"
          optionLabel="label"
          optionValue="value"
          :placeholder="t('admin.sorting')"
          :aria-label="t('admin.sorting')"
          fluid
          @update:modelValue="applySort"
        />
      </UToolbar>
      <USelectionBar v-if="canDeleteMany" :count="selected.length" :clearLabel="t('admin.clear_selection')" @clear="selected = []">
        <Button :label="t('admin.delete')" icon="pi pi-trash" severity="danger" text size="small" @click="removal.removeMany" />
      </USelectionBar>
      <DataTable
        v-model:selection="selected"
        v-bind="table.bindings.value"
        class="users-table"
        dataKey="uuid"
        :sortField="sortField"
        :sortOrder="sortOrder"
        @sort="rememberSort"
      >
        <template #empty>
          <UTableState icon="pi pi-users" v-bind="table.stateBindings.value" />
        </template>
        <Column
          v-if="canDeleteMany"
          selectionMode="multiple"
          headerStyle="width: 44px"
          bodyClass="users__select"
          :pt="{ headerCell: { 'data-label': t('admin.select_all_rows') } }"
        />
        <Column field="username" :header="t('admin.username')" sortable bodyClass="users__player-cell">
          <template #body="{ data }">
            <NuxtLink :to="`/users/${data.uuid}`" class="users__player">
              <SkinView2D class="users__head" :width="32" :height="32" :skin="data.skin" />
              <span class="users__name">{{ data.username }}</span>
            </NuxtLink>
          </template>
        </Column>
        <Column field="email" header="Email" sortable bodyClass="users__email-cell">
          <template #body="{ data }"
            ><span class="u-muted users__email">{{ data.email }}</span></template
          >
        </Column>
        <Column field="created" :header="t('admin.registered_date')" sortable bodyClass="users__created-cell">
          <template #body="{ data }"
            ><span class="u-num">{{ dateTime(data.created) }}</span></template
          >
        </Column>
        <Column field="roles" :header="t('admin.roles')" bodyClass="users__roles-cell">
          <template #body="{ data }">
            <EntitySummary :items="rolesOf(data)" />
          </template>
        </Column>
        <Column headerStyle="width: 1%" bodyClass="users__actions-cell">
          <template #body="{ data }">
            <URowActions :actions="actionsFor(data)" :moreLabel="t('admin.more_actions')" />
          </template>
        </Column>
      </DataTable>
    </UPanel>

    <UsersCreateDialog v-model:visible="creating" :roles="roles" @created="table.load()" />
  </div>
</template>

<script setup lang="ts">
import type { RowAction } from '~/types/ui'
import { usePermissions } from '~/composables/useAccess'
import { QUERY_KEYS } from '~/constants/query-actions'
import { USER_SORT_OPTIONS } from '~/constants/users'

interface UserRow {
  uuid: string
  username: string
  email: string
  created: string
  superuser?: boolean
  skin?: object | null
  roles: { id: string; name: string }[]
}

const SUPERUSER_TAG = { id: 'superuser', name: 'SuperUser' }

const { t } = useI18n()
const { $api } = useNuxtApp()
const { dateTime } = useFormat()
const notify = useNotify()
const { can } = usePermissions()

const table = useLazyTable<UserRow>({ url: '/users' })
const roles = ref<{ id: string; name: string }[]>([])
const selected = useSelection<UserRow>(table.items)
const creating = ref(false)

const sortField = ref<string | undefined>()
const sortOrder = ref<number | undefined>()

const sortOptions = computed(() => USER_SORT_OPTIONS.map((option) => ({ value: option.value, label: t(option.labelKey) })))
const sortValue = computed(() => (sortField.value ? `${sortField.value}:${sortOrder.value}` : null))

function rememberSort(event: { sortField?: unknown; sortOrder?: number | null }) {
  sortField.value = event.sortField ? String(event.sortField) : undefined
  sortOrder.value = event.sortOrder ?? undefined
}

function applySort(value: string) {
  const option = USER_SORT_OPTIONS.find((candidate) => candidate.value === value)
  if (!option) return
  sortField.value = option.field
  sortOrder.value = option.order
  return table.onSort({ sortField: option.field, sortOrder: option.order } as Parameters<typeof table.onSort>[0])
}

const canDeleteMany = computed(() => can('panel.users.delete.many'))

const removal = useBulkRemoval<UserRow>({
  url: '/users',
  key: (user) => user.uuid,
  selected,
  reload: table.load,
  removedKey: 'admin.user_deleted',
  removedManyKey: 'admin.users_deleted',
})

const rolesOf = (user: UserRow) => [...(user.superuser ? [SUPERUSER_TAG] : []), ...(user.roles || [])]

function actionsFor(user: UserRow): RowAction[] {
  const editable = can('panel.users.update')
  return [
    {
      key: 'open',
      inline: true,
      label: editable ? t('admin.edit') : t('admin.users_open'),
      icon: editable ? 'pi pi-pencil' : 'pi pi-eye',
      to: `/users/${user.uuid}`,
    },
    {
      key: 'logs',
      label: t('admin.logs_open_for_player'),
      icon: 'pi pi-history',
      to: `/logs?player=${user.uuid}`,
      perm: 'panel.logs.read',
    },
    {
      key: 'delete',
      label: t('admin.delete'),
      icon: 'pi pi-trash',
      danger: true,
      perm: 'panel.users.delete',
      command: () => removal.remove(user),
    },
  ]
}

useQueryAction(QUERY_KEYS.search, async (value) => {
  table.search.value = value
  await table.applySearch()
})

onMounted(async () => {
  await table.load()
  try {
    roles.value = (await $api.get('/admin/roles').then((response) => response.data)).filter((role: { id: string }) => role.id !== 'banned')
  } catch (error) {
    notify.error(error)
  }
})
</script>

<style scoped>
.users {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.users__player {
  display: inline-flex;
  align-items: center;
  gap: 12px;
  color: var(--u-ink);
  font-weight: 600;
  text-decoration: none;
}

.users__player:hover .users__name {
  color: var(--u-accent-text);
}

.users__head {
  flex: none;
  width: 32px;
  height: 32px;
  border-radius: var(--u-r-inner);
  overflow: hidden;
  image-rendering: pixelated;
}

.users__name {
  transition: color var(--u-dur) var(--u-ease);
}

.users__list {
  container: users-list / inline-size;
}

.users__sort {
  display: none;
}

.users__email {
  display: block;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

@container users-list (max-width: 40rem) {
  .users__sort {
    display: flex;
  }

  .users-table :deep(.p-datatable-thead > tr:not(:has(input))) {
    display: none;
  }

  .users-table :deep(.p-datatable-thead > tr > th.p-datatable-sortable-column) {
    display: none;
  }

  .users-table :deep(.p-datatable-tbody > tr) {
    display: grid;
    grid-template-columns: auto minmax(0, 1fr) auto auto;
    align-items: center;
    gap: 4px 0;
    padding: 10px 14px;
  }

  .users-table :deep(.p-datatable-tbody > tr > td) {
    display: block;
    min-width: 0;
    text-align: start;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }

  .users-table :deep(.p-datatable-tbody > tr > td::before) {
    display: none;
  }

  .users-table :deep(.p-datatable-tbody > tr > td.users__select) {
    grid-column: 1;
    grid-row: 1 / span 3;
    margin-inline-end: 12px;
  }

  .users-table :deep(.p-datatable-thead > tr > th[data-label]) {
    display: flex;
    align-items: center;
    gap: 12px;
  }

  .users-table :deep(.p-datatable-thead > tr > th[data-label]::after) {
    content: attr(data-label);
    color: var(--u-ink-2);
    font-size: var(--u-t-sm);
    font-weight: 400;
  }

  .users-table :deep(.p-datatable-tbody > tr > td.users__player-cell) {
    grid-column: 2 / 4;
    grid-row: 1;
  }

  .users-table :deep(.p-datatable-tbody > tr > td.users__email-cell) {
    grid-column: 2 / 4;
    grid-row: 2;
    font-size: var(--u-t-sm);
  }

  .users-table :deep(.p-datatable-tbody > tr > td.users__roles-cell) {
    grid-column: 2 / 4;
    grid-row: 3;
    justify-content: flex-start;
    overflow: visible;
  }

  .users-table :deep(.p-datatable-tbody > tr > td.users__created-cell) {
    display: none;
  }

  .users-table :deep(.p-datatable-tbody > tr > td.users__actions-cell) {
    grid-column: 4;
    grid-row: 1 / span 3;
    margin-inline-start: 8px;
    overflow: visible;
  }

  .users-table :deep(.users__player) {
    max-width: 100%;
  }

  .users-table :deep(.users__name) {
    min-width: 0;
    overflow: hidden;
    text-overflow: ellipsis;
  }
}
</style>
