<template>
  <NuxtLink v-if="link" :to="link" class="money-player">{{ username }}</NuxtLink>
  <span v-else-if="username" class="money-player">{{ username }}</span>
  <span v-else class="u-muted">—</span>
</template>

<script setup lang="ts">
const props = defineProps<{ uuid?: string | null; username?: string | null }>()

const playerLink = usePlayerLink()
const link = computed(() => playerLink(props.uuid))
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
