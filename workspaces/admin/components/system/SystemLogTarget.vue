<template>
  <div v-if="log.targetType" class="log-target">
    <template v-if="target">
      <NuxtLink v-if="target.to && canOpen(target.to)" :to="target.to" class="log-target__link" :class="rawClass">{{
        target.label
      }}</NuxtLink>
      <span v-else :class="rawClass">{{ target.label }}</span>
    </template>
    <span class="u-muted">{{ translatedOr(t, `audit.target.${log.targetType}`, log.targetType) }}</span>
  </div>
  <span v-else class="u-muted">—</span>
</template>

<script setup lang="ts">
import type { AuditLog } from '~/types/system'
import { logTarget, translatedOr } from '~/utils/logs'

const props = defineProps<{ log: AuditLog }>()

const { t } = useI18n()
const canOpen = useRouteAccess()

const target = computed(() => logTarget(props.log))
const rawClass = computed(() => (target.value?.raw ? 'u-mono log-target__raw' : undefined))
</script>

<style scoped>
.log-target {
  display: flex;
  flex-direction: column;
  min-width: 0;
}

.log-target__link {
  color: var(--u-ink);
  font-weight: 600;
  text-decoration: none;
  transition: color var(--u-dur) var(--u-ease);
}

.log-target__link:hover {
  color: var(--u-accent-text);
}

.log-target__raw {
  display: block;
  max-width: 14ch;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
</style>
