<template>
  <NuxtLink v-if="uuid && canOpen" :to="`/users/${uuid}`" class="money-player">{{ username }}</NuxtLink>
  <span v-else-if="username" class="money-player">{{ username }}</span>
  <span v-else class="u-muted">—</span>
</template>

<script setup lang="ts">
import { usePermissions } from '~/composables/useAccess'

defineProps<{ uuid?: string | null; username?: string | null }>()

const { can } = usePermissions()
const canOpen = computed(() => can('panel.users.read'))
</script>

<style scoped>
.money-player {
  color: var(--u-ink);
  font-weight: 600;
  text-decoration: none;
  transition: color var(--u-dur) var(--u-ease);
}

a.money-player:hover {
  color: var(--u-accent-text);
}
</style>
