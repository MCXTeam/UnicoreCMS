<template>
  <div class="users-economy">
    <UsersBalancePanel :user="user" @changed="emit('changed')" />
    <UsersGroupsPanel :uuid="user.uuid" :servers="references.servers" :groups="references.groups" :periods="references.periods" />
    <UsersPermissionsPanel
      :uuid="user.uuid"
      :servers="references.servers"
      :permissions="references.permissions"
      :periods="references.periods"
    />
    <UsersWarehousePanel :uuid="user.uuid" :servers="references.servers" />
  </div>
</template>

<script setup lang="ts">
import type { DonateGroup, DonatePeriod, DonatePermission, UserProfile, UserServer } from '~/types/users'

defineProps<{
  user: UserProfile
  references: { servers: UserServer[]; groups: DonateGroup[]; permissions: DonatePermission[]; periods: DonatePeriod[] }
}>()
const emit = defineEmits<{ changed: [] }>()
</script>

<style scoped>
.users-economy {
  display: flex;
  flex-direction: column;
  gap: 20px;
}
</style>
