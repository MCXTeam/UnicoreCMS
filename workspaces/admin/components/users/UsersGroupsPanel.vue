<template>
  <UPanel :title="t('admin.menu_donate_groups')" flush>
    <template #actions>
      <UCan perm="panel.users.donate">
        <Button size="small" :label="t('admin.give')" icon="pi pi-plus" @click="giving = true" />
      </UCan>
    </template>
    <DataTable :value="grants.items.value" :loading="grants.loading.value" dataKey="id">
      <template #empty>
        <UEmpty icon="pi pi-star" :title="t('admin.user_groups_empty')" />
      </template>
      <Column field="server.name" :header="t('cabinet.server')">
        <template #body="{ data }"><UsersEntityLabel :entity="data.server" /></template>
      </Column>
      <Column field="group.name" :header="t('admin.group')">
        <template #body="{ data }"><UsersEntityLabel :entity="data.group" /></template>
      </Column>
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
    <UsersGiveGroupDialog
      v-model:visible="giving"
      :servers="donateServers"
      :groups="groups"
      :periods="periods"
      :saving="grants.loading.value"
      @submit="give"
    />
  </UPanel>
</template>

<script setup lang="ts">
import type { RowAction } from '~/components/ui/RowActions.vue'
import { scopedServers, useServerScope } from '~/composables/useAccess'
import { USER_ACCESS, USER_GRANTS } from '~/constants/users'
import type { DonateGroup, DonatePeriod, UserGroupGrant, UserServer } from '~/types/users'

const props = defineProps<{ uuid: string; servers: UserServer[]; groups: DonateGroup[]; periods: DonatePeriod[] }>()

const { t } = useI18n()
const { dateTime } = useFormat()
const confirm = useConfirmAction()

const giving = ref(false)
const grants = useUserGrants<UserGroupGrant>('groups', toRef(props, 'uuid'))
const donateScope = useServerScope(USER_ACCESS.canDonate)
const donateServers = computed(() => scopedServers(props.servers, donateScope.value))

const rowActions = (grant: UserGroupGrant): RowAction[] => [
  {
    key: 'revoke',
    inline: true,
    danger: true,
    label: t(USER_GRANTS.groups.revokeHeaderKey),
    icon: 'pi pi-trash',
    perm: USER_ACCESS.canDonate,
    command: () => confirm.remove({ header: t(USER_GRANTS.groups.revokeHeaderKey), accept: () => grants.revoke(grant.id) }),
  },
]

async function give(body: Record<string, unknown>) {
  if (await grants.give(body)) giving.value = false
}

onMounted(grants.load)
</script>
