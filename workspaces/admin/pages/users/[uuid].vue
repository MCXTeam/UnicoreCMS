<template>
  <div class="user-page">
    <template v-if="user">
      <UsersProfileHeader :user="user" />

      <Tabs v-model:value="section">
        <TabList>
          <Tab :value="USER_TAB.main">{{ t('admin.tab_main') }}</Tab>
          <Tab v-if="canReadHardware" :value="USER_TAB.hardware">{{ t('hardware.title') }}</Tab>
          <Tab v-if="economyVisible" :value="USER_TAB.economy">{{ t('admin.economy') }}</Tab>
        </TabList>
        <TabPanels>
          <TabPanel :value="USER_TAB.main">
            <UsersSectionMain :user="user" :roles="references.roles.value" @changed="reload" />
          </TabPanel>
          <TabPanel v-if="canReadHardware" :value="USER_TAB.hardware">
            <UserHardwarePanel :uuid="user.uuid" />
          </TabPanel>
          <TabPanel v-if="economyVisible" :value="USER_TAB.economy">
            <UsersSectionEconomy :user="user" :references="economyReferences" @changed="reload" />
          </TabPanel>
        </TabPanels>
      </Tabs>

      <ExtensionSlot name="users.profile" :user="user" />
    </template>

    <UPanel v-else-if="failed">
      <UEmpty icon="pi pi-user" :title="t('profile.not_found_title')">
        <template #actions>
          <Button as="router-link" to="/users" :label="t('admin.menu_users')" severity="secondary" outlined />
        </template>
      </UEmpty>
    </UPanel>

    <div v-else class="user-page__skeleton" role="status">
      <USkeleton width="64px" height="64px" radius="var(--u-r-panel)" />
      <USkeleton width="40%" height="28px" />
      <USkeleton height="240px" radius="var(--u-r-panel)" />
    </div>
  </div>
</template>

<script setup lang="ts">
import { USER_ACCESS, USER_TAB } from '~/constants/users'

const { t } = useI18n()
const route = useRoute()

const uuid = computed(() => String(route.params.uuid))
const section = ref<string>(USER_TAB.main)

const { canReadHardware, canBalanceReal, canBalanceBonus, canMoneyServers, canGive, canDonate, canReadDonate } = useAccess(USER_ACCESS)

const { user, failed, load: loadUser } = useUserProfile(uuid)
const references = useUserReferences(computed(() => canDonate.value || canReadDonate.value))

const economyVisible = computed(
  () => canBalanceReal.value || canBalanceBonus.value || canMoneyServers.value || canDonate.value || canGive.value,
)

const economyReferences = computed(() => ({
  servers: references.servers.value,
  groups: references.donateGroups.value,
  permissions: references.donatePermissions.value,
  periods: references.periods.value,
}))

const reload = () => loadUser()

useHead({ title: computed(() => user.value?.username ?? t('admin.menu_users')) })

onMounted(async () => {
  await references.load()
  await loadUser()
})
</script>

<style scoped>
.user-page {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.user-page__skeleton {
  display: flex;
  flex-direction: column;
  gap: 16px;
}
</style>
