<template>
  <UCan perm="panel.users.ban">
    <UPanel class="users-ban-panel" :title="t('punishments.account')">
      <template #header-meta>
        <UStatus :tone="user.ban ? 'error' : 'done'" :label="t(user.ban ? 'admin.user_account_banned' : 'admin.user_account_active')" />
      </template>
      <VeeForm v-slot="{ meta }" as="div" class="users-ban">
        <UCallout tone="info">{{ t('punishments.account_scope') }}</UCallout>
        <UFormField v-model="ban.reason" name="reason" :label="t('admin.reason')" rules="required" v-slot="{ id, value, update, blur }">
          <InputText :id="id" :modelValue="value" autocomplete="off" @update:modelValue="update" @blur="blur" />
        </UFormField>
        <UField :label="t('admin.expires_empty')" v-slot="{ id }">
          <DatePicker v-model="ban.expires" :inputId="id" showTime showSeconds showIcon iconDisplay="input" />
        </UField>
        <div class="users-ban__actions">
          <Button
            :loading="saving"
            :disabled="!meta.valid"
            :label="t('admin.ban_button')"
            icon="pi pi-ban"
            severity="danger"
            @click="create"
          />
          <Button
            :loading="saving"
            :disabled="!user.ban"
            :label="t('admin.unban_button')"
            icon="pi pi-lock-open"
            severity="secondary"
            outlined
            @click="remove"
          />
        </div>
      </VeeForm>
    </UPanel>
  </UCan>
</template>

<script setup lang="ts">
import { Form as VeeForm } from 'vee-validate'
import type { UserProfile } from '~/types/users'

const props = defineProps<{ user: UserProfile }>()
const emit = defineEmits<{ changed: [] }>()

const { t } = useI18n()
const { $api } = useNuxtApp()
const notify = useNotify()

const saving = ref(false)
const ban = reactive({ reason: '', expires: null as Date | null })

function syncBan(user: UserProfile) {
  ban.reason = user.ban?.reason ?? ''
  ban.expires = user.ban?.expires ? new Date(user.ban.expires) : null
}

watch(() => props.user, syncBan, { immediate: true })

async function run(request: () => Promise<unknown>, successKey: string) {
  saving.value = true
  try {
    await request()
    notify.success(t(successKey))
    emit('changed')
  } catch (error) {
    notify.error(error)
  } finally {
    saving.value = false
  }
}

const create = () =>
  run(() => $api.post('/bans/admin', { user_uuid: props.user.uuid, expires: ban.expires, reason: ban.reason }), 'admin.ban_updated')

const remove = () => run(() => $api.delete(`/bans/admin/${props.user.uuid}`), 'admin.ban_removed')
</script>

<style scoped>
.users-ban {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.users-ban__actions {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}
</style>
