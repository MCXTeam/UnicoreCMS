<template>
  <Dialog class="u-dialog-sm" v-model:visible="visible" modal :header="t('admin.referal_dialog')">
    <div class="referals-dialog">
      <UField :label="t('admin.referal_player')" required v-slot="{ id }">
        <AutoComplete
          v-model="form.user"
          :inputId="id"
          :suggestions="candidates"
          :disabled="updating"
          optionLabel="username"
          appendTo="body"
          @complete="lookup"
        >
          <template #option="{ option }"><ReferalsPlayer :player="option" :size="20" /></template>
        </AutoComplete>
      </UField>
      <UField :label="t('admin.referal_inviter')" :hint="t('admin.referal_inviter_hint')" required v-slot="{ id }">
        <AutoComplete
          v-model="form.inviter"
          :inputId="id"
          :suggestions="candidates"
          optionLabel="username"
          appendTo="body"
          @complete="lookup"
        >
          <template #option="{ option }"><ReferalsPlayer :player="option" :size="20" /></template>
        </AutoComplete>
      </UField>
    </div>

    <template #footer>
      <Button :disabled="saving" :label="t('common.cancel')" severity="secondary" text @click="visible = false" />
      <Button :loading="saving" :disabled="!ready" :label="t('common.save')" icon="pi pi-check" @click="save" />
    </template>
  </Dialog>
</template>

<script setup lang="ts">
import { isConflict } from '~/utils/http'
import type { ReferalForm, ReferalRow } from '~/types/referals'

const props = defineProps<{ source: ReferalRow | null }>()
const emit = defineEmits<{ saved: [] }>()
const visible = defineModel<boolean>('visible', { default: false })

const { t } = useI18n()
const { $api } = useNuxtApp()
const notify = useNotify()

const form = ref<ReferalForm>({ user: null, inviter: null })
const candidates = ref<NonNullable<ReferalForm['user']>[]>([])
const saving = ref(false)

const updating = computed(() => Boolean(props.source))
const ready = computed(() => Boolean(form.value.user?.uuid && form.value.inviter?.uuid))

watch(visible, (open) => {
  if (!open) return

  form.value = { user: props.source?.user ?? null, inviter: props.source?.inviter ?? null }
  candidates.value = []
})

async function lookup(event: { query: string }) {
  candidates.value = await $api
    .get('/admin/referals/lookup', { params: { search: event.query } })
    .then((response) => response.data)
    .catch(() => [])
}

async function save() {
  const { user, inviter } = form.value

  if (!user?.uuid || !inviter?.uuid) return

  saving.value = true

  try {
    if (updating.value) await $api.patch(`/admin/referals/${user.uuid}`, { inviter_uuid: inviter.uuid })
    else await $api.post('/admin/referals', { user_uuid: user.uuid, inviter_uuid: inviter.uuid })

    notify.success(t(updating.value ? 'admin.referal_updated' : 'admin.referal_created'))
    visible.value = false
    emit('saved')
  } catch (error) {
    notify.error(error, isConflict(error) ? 'admin.referal_exists' : 'admin.invalid_data')
  } finally {
    saving.value = false
  }
}
</script>

<style scoped>
.referals-dialog {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.referals-dialog :deep(.p-autocomplete),
.referals-dialog :deep(.p-autocomplete-input) {
  width: 100%;
}
</style>
