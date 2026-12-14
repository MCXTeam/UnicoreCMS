<template>
  <div ref="root" class="users-main" :style="layoutVars">
    <div class="users-main__grid">
      <UsersBanPanel v-if="stacked" :user="user" @changed="emit('changed')" />
      <div class="users-main__column">
        <UsersProfileForm :user="user" :roles="roles" @saved="emit('changed')" />
      </div>
      <div class="users-main__column">
        <UsersSecurityPanel :user="user" @changed="emit('changed')" />
        <UsersBanPanel v-if="!stacked" :user="user" @changed="emit('changed')" />
        <UsersAppearancePanel :user="user" @changed="emit('changed')" />
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { USER_MAIN_COLUMN_MIN, USER_MAIN_GAP } from '~/constants/users'
import type { UserProfile, UserRole } from '~/types/users'

defineProps<{ user: UserProfile; roles: UserRole[] }>()
const emit = defineEmits<{ changed: [] }>()

const root = ref<HTMLElement>()
const { width } = useElementSize(root)
const stacked = computed(() => width.value > 0 && width.value < USER_MAIN_COLUMN_MIN * 2 + USER_MAIN_GAP)
const layoutVars = { '--users-column-min': `${USER_MAIN_COLUMN_MIN}px`, '--users-gap': `${USER_MAIN_GAP}px` }
</script>

<style scoped>
.users-main__grid {
  display: flex;
  flex-wrap: wrap;
  align-items: flex-start;
  gap: var(--users-gap);
}

.users-main__grid > :deep(.users-ban-panel) {
  flex: 1 1 100%;
}

.users-main__column {
  display: flex;
  flex: 1 1 var(--users-column-min);
  flex-direction: column;
  gap: var(--users-gap);
  min-width: 0;
}

.users-main__column:empty {
  display: none;
}
</style>
