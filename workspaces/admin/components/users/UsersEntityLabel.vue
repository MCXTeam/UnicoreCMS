<template>
  <span class="users-entity">
    <IconAvatar v-if="withIcon" :path="entity.icon" />
    <span class="users-entity__name">{{ entity.name }}</span>
    <span v-if="withId" class="users-entity__id u-mono u-muted">#{{ entity.id }}</span>
  </span>
</template>

<script setup lang="ts">
import type { EntityId } from '~/types/users'

withDefaults(defineProps<{ entity: { id: EntityId; name: string; icon?: string | null }; withIcon?: boolean; withId?: boolean }>(), {
  withIcon: true,
  withId: false,
})
</script>

<style scoped>
.users-entity {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  min-width: 0;
}

.users-entity__name {
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
}

.users-entity__id {
  flex: none;
}
</style>
