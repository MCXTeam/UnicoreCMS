<template>
  <UPanel :title="t('admin.menu_donate_permissions')" flush>
    <template #actions>
      <UCan perm="panel.users.donate">
        <Button size="small" :label="t('admin.give')" icon="pi pi-plus" @click="giving = true" />
      </UCan>
    </template>
    <DataTable :value="grants.items.value" :loading="grants.loading.value" dataKey="id">
      <template #empty>
        <UEmpty icon="pi pi-key" :title="t('admin.user_permissions_empty')" />
      </template>
      <Column field="server.name" :header="t('cabinet.server')">
        <template #body="{ data }">
          <UsersEntityLabel v-if="data.server" :entity="data.server" />
          <span v-else>{{ t('admin.web_site') }}</span>
        </template>
      </Column>
      <Column field="permission.name" :header="t('admin.right')" />
      <Column field="expired" :header="t('admin.expires')">
        <template #body="{ data }"
          ><span class="u-num">{{ data.expired ? dateTime(data.expired) : t('players.never') }}</span></template
        >
      </Column>
      <Column headerStyle="width: 1%">
        <template #body="{ data }">
          <URowActions :actions="rowActions(data)" :moreLabel="t('admin.more_actions')" />
        </template>
      </Column>
    </DataTable>
    <UsersGivePermissionDialog
      v-model:visible="giving"
      :servers="donateServers"
      :permissions="givablePermissions"
      :periods="periods"
      :saving="grants.loading.value"
      @submit="give"
    />
  </UPanel>
</template>

<script setup lang="ts">
import type { RowAction } from '~/components/ui/RowActions.vue'
import { scopedServers, useServerScope } from '~/composables/useAccess'
import { USER_ACCESS, USER_GRANTS, WEB_PERMISSION_TYPE } from '~/constants/users'
import type { DonatePeriod, DonatePermission, UserPermissionGrant, UserServer } from '~/types/users'

const props = defineProps<{ uuid: string; servers: UserServer[]; permissions: DonatePermission[]; periods: DonatePeriod[] }>()

const { t } = useI18n()
const { dateTime } = useFormat()
const confirm = useConfirmAction()

const giving = ref(false)
const grants = useUserGrants<UserPermissionGrant>('permissions', toRef(props, 'uuid'))
const donateScope = useServerScope(USER_ACCESS.canDonate)
const donateServers = computed(() => scopedServers(props.servers, donateScope.value))

const givablePermissions = computed(() => {
  const everywhere = donateScope.value === null
  const allowed = donateServers.value.map((server) => server.id)

  return props.permissions.filter((permission) => {
    if (permission.type === WEB_PERMISSION_TYPE || !permission.servers?.length) return everywhere

    return permission.servers.some((entry) => allowed.includes(entry.id))
  })
})

const rowActions = (grant: UserPermissionGrant): RowAction[] => [
  {
    key: 'revoke',
    inline: true,
    danger: true,
    label: t(USER_GRANTS.permissions.revokeHeaderKey),
    icon: 'pi pi-trash',
    perm: USER_ACCESS.canDonate,
    command: () => confirm.remove({ header: t(USER_GRANTS.permissions.revokeHeaderKey), accept: () => grants.revoke(grant.id) }),
  },
]

async function give(body: Record<string, unknown>) {
  if (await grants.give(body)) giving.value = false
}

onMounted(grants.load)
</script>
