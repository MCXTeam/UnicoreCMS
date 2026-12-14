<template>
  <Dialog class="u-dialog-sm" v-model:visible="visible" modal :header="t('admin.gift_stats')" @show="load">
    <DataTable :value="activations" :loading="loading">
      <template #empty>
        <UEmpty icon="pi pi-gift" :title="t('admin.gift_stats_empty')" />
      </template>
      <Column field="username" :header="t('admin.username')" />
      <Column field="created" :header="t('admin.date')">
        <template #body="{ data }"
          ><span class="u-num">{{ dateTime(data.created) }}</span></template
        >
      </Column>
    </DataTable>
  </Dialog>
</template>

<script setup lang="ts">
import type { GiftActivation, GiftRow } from '~/types/gifts'

const props = defineProps<{ gift: GiftRow | null }>()
const visible = defineModel<boolean>('visible', { default: false })

const { t } = useI18n()
const { $api } = useNuxtApp()
const notify = useNotify()
const { dateTime } = useFormat()

const activations = ref<GiftActivation[]>([])
const loading = ref(false)

async function load() {
  if (!props.gift) return
  loading.value = true
  activations.value = []
  try {
    activations.value = (await $api.get<GiftActivation[]>(`/cabinet/gifts/${props.gift.id}/activations`)).data
  } catch (error) {
    notify.error(error)
  } finally {
    loading.value = false
  }
}
</script>
