<template>
  <div class="users-main">
    <div class="users-main__column">
      <UsersProfileForm :user="user" :roles="roles" @saved="emit('changed')" />
    </div>
    <div class="users-main__column">
      <UsersSecurityPanel :user="user" @changed="emit('changed')" />
      <UsersBanPanel :user="user" @changed="emit('changed')" />
      <UsersAppearancePanel :user="user" @changed="emit('changed')" />
    </div>
  </div>
</template>

<script setup lang="ts">
import type { UserProfile, UserRole } from '~/types/users'

defineProps<{ user: UserProfile; roles: UserRole[] }>()
const emit = defineEmits<{ changed: [] }>()
</script>

<style scoped>
.users-main {
  display: flex;
  flex-wrap: wrap;
  align-items: flex-start;
  gap: 20px;
}

.users-main__column {
  display: flex;
  flex: 1 1 420px;
  flex-direction: column;
  gap: 20px;
  min-width: 0;
}

.users-main__column:empty {
  display: none;
}
</style>
