<template>
  <ul class="news-targets">
    <li v-for="target in targets" :key="target.id" class="news-targets__item">
      <Checkbox v-model="selected" :inputId="`${scope}-target-${target.id}`" :value="target.id" />
      <label :for="`${scope}-target-${target.id}`">
        {{ target.name }}
        <span class="u-muted">({{ t(`admin.webhook_request_${target.request}`) }})</span>
      </label>
    </li>
  </ul>
</template>

<script setup lang="ts">
import type { PublishTarget } from '~/types/content'

defineProps<{ targets: PublishTarget[]; scope: string }>()

const selected = defineModel<number[]>({ default: () => [] })

const { t } = useI18n()
</script>

<style scoped>
.news-targets {
  display: flex;
  flex-direction: column;
  gap: 8px;
  margin: 0;
  padding: 0;
  list-style: none;
}

.news-targets__item {
  display: flex;
  align-items: center;
  gap: 10px;
}
</style>
