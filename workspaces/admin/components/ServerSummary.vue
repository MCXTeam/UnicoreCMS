<template>
  <details v-if="servers && servers.length > 1" class="text-left">
    <summary>
      {{ servers[0].name }} <b>+{{ servers.length - 1 }}</b>
    </summary>
    <div v-for="server in servers.slice(1)" :key="server.id" class="mt-1">{{ server.name }}</div>
  </details>
  <span v-else>{{ servers?.[0]?.name || '—' }}</span>
</template>

<script setup lang="ts">
defineProps<{ servers?: { id: string | number; name: string }[] }>()
</script>

<style scoped>
summary {
  cursor: pointer;
}
b {
  color: var(--primary-color);
  white-space: nowrap;
}
</style>
