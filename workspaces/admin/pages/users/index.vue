<template>
  <div class="users">
    <UPageHeader :title="t('admin.users_title')" :count="table.loaded.value ? table.total.value : undefined">
      <template #actions>
        <UCan perm="panel.users.create">
          <Button :label="t('admin.create')" icon="pi pi-plus" @click="creating = true" />
        </UCan>
      </template>
    </UPageHeader>

    <UPanel flush>
      <UToolbar>
        <USearch v-model="table.search.value" @submit="table.applySearch()" />
      </UToolbar>
      <USelectionBar v-if="canDeleteMany" :count="selected.length" :clearLabel="t('admin.clear_selection')" @clear="selected = []">
        <Button :label="t('admin.delete')" icon="pi pi-trash" severity="danger" text size="small" @click="removal.removeMany" />
      </USelectionBar>
      <DataTable v-model:selection="selected" v-bind="table.bindings.value" dataKey="uuid">
        <template #empty>
          <UEmpty icon="pi pi-users" :title="t('common.no_results')" />
        </template>
        <Column v-if="canDeleteMany" selectionMode="multiple" headerStyle="width: 44px" />
        <Column field="username" :header="t('admin.username')" sortable>
          <template #body="{ data }">
            <NuxtLink :to="`/users/${data.uuid}`" class="users__player">
              <SkinView2D class="users__head" :width="32" :height="32" :skin="data.skin" />
              <span class="users__name">{{ data.username }}</span>
            </NuxtLink>
          </template>
        </Column>
        <Column field="email" header="Email" sortable>
          <template #body="{ data }"
            ><span class="u-muted">{{ data.email }}</span></template
          >
        </Column>
        <Column field="created" :header="t('admin.registered_date')" sortable>
          <template #body="{ data }"
            ><span class="u-num">{{ dateTime(data.created) }}</span></template
          >
        </Column>
        <Column field="roles" :header="t('admin.roles')">
          <template #body="{ data }">
            <EntitySummary :items="rolesOf(data)" />
          </template>
        </Column>
        <Column headerStyle="width: 1%">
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
import type { RowAction } from '~/components/ui/RowActions.vue'
import { usePermissions } from '~/composables/useAccess'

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

useHead({ title: computed(() => t('admin.menu_users')) })

const table = useLazyTable<UserRow>({ url: '/users' })
const roles = ref<{ id: string; name: string }[]>([])
const selected = useSelection<UserRow>(table.items)
const creating = ref(false)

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
  border-radius: 7px;
  overflow: hidden;
  image-rendering: pixelated;
}

.users__name {
  transition: color var(--u-dur) var(--u-ease);
}
</style>
