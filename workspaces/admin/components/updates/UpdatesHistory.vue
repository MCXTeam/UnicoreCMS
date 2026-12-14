<template>
  <UPanel flush :title="t('updates.history')">
    <TransitionGroup name="u-list" tag="div">
      <UListRow v-for="item in operations" :key="item.id" :title="item.manifest?.version ?? '—'" :meta="dateTime(item.createdAt)">
        <template #end>
          <UPill :tone="updateStateTone(item.state)" :label="t(`updates.state.${item.state}`)" />
        </template>
      </UListRow>
    </TransitionGroup>
  </UPanel>
</template>

<script setup lang="ts">
import type { UpdateOperation } from '~/types/updates'
import { updateStateTone } from '~/utils/updates'

defineProps<{ operations: UpdateOperation[] }>()

const { t } = useI18n()
const { dateTime } = useFormat()
</script>
