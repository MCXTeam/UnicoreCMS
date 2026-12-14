<template>
  <UPanel v-if="visible" :title="t('cabinet.tab_settings')">
    <VeeForm v-if="canEditPassword()" v-slot="{ meta, resetForm }" as="div" class="users-security__form">
      <UFormField
        v-model="form.password"
        name="password"
        :label="t('auth.password')"
        rules="required|isStrongPassword"
        v-slot="{ id, value, update, blur }"
      >
        <div class="users-security__password">
          <InputText
            :id="id"
            :modelValue="value"
            :placeholder="t('admin.unchanged')"
            :type="passwordVisible ? 'text' : 'password'"
            autocomplete="new-password"
            @update:modelValue="update"
            @blur="blur"
          />
          <Button
            type="button"
            icon="pi pi-refresh"
            severity="secondary"
            :aria-label="t('admin.password_generate')"
            v-tooltip.top="t('admin.password_generate')"
            @click="generate(update)"
          />
        </div>
      </UFormField>
      <UFormField
        v-model="form.password_confirm"
        name="password_confirm"
        :label="t('auth.password_confirm')"
        :hint="t('auth.sessions_closed_hint')"
        rules="required|confirmed:@password"
        v-slot="{ id, value, update, blur }"
      >
        <InputText
          :id="id"
          :modelValue="value"
          :placeholder="t('admin.unchanged')"
          type="password"
          autocomplete="new-password"
          @update:modelValue="update"
          @blur="blur"
        />
      </UFormField>
      <div>
        <Button
          :loading="saving"
          :disabled="!meta.valid"
          :label="t('admin.change_password')"
          icon="pi pi-key"
          @click="savePassword(resetForm)"
        />
      </div>
    </VeeForm>

    <div v-if="canEditPassword() && (canResetTwoFactor || canCloseSessions)" class="users-security__divider" />

    <div v-if="canResetTwoFactor || canCloseSessions" class="users-security__danger">
      <UCan perm="panel.users.twofactor.reset">
        <Button
          :disabled="!user.two_factor_enabled"
          :label="t('admin.reset_2fa')"
          icon="pi pi-shield"
          severity="danger"
          outlined
          @click="resetTwoFactor"
        />
      </UCan>
      <UCan perm="panel.users.sessions.revoke">
        <Button :label="t('admin.close_sessions')" icon="pi pi-sign-out" severity="danger" outlined @click="closeSessions" />
      </UCan>
    </div>
  </UPanel>
</template>

<script setup lang="ts">
import { generatePassword } from 'unicore-common/password'
import { Form as VeeForm } from 'vee-validate'
import { USER_ACCESS, USER_FIELD_ACCESS } from '~/constants/users'
import type { UserProfile } from '~/types/users'

const props = defineProps<{ user: UserProfile }>()
const emit = defineEmits<{ changed: [] }>()

const { t } = useI18n()
const { $api } = useNuxtApp()
const notify = useNotify()
const confirm = useConfirmAction()
const { canResetTwoFactor, canCloseSessions } = useAccess({
  canResetTwoFactor: USER_ACCESS.canResetTwoFactor,
  canCloseSessions: USER_ACCESS.canCloseSessions,
})
const { canEditPassword } = useFieldAccess('user', { canEditPassword: USER_FIELD_ACCESS.canEditPassword })

const form = reactive({ password: '', password_confirm: '' })
const passwordVisible = ref(false)
const saving = ref(false)

const visible = computed(() => canEditPassword() || canResetTwoFactor.value || canCloseSessions.value)

function generate(update: (value: string) => void) {
  const password = generatePassword()
  form.password_confirm = password
  passwordVisible.value = true
  update(password)
}

async function savePassword(resetForm: () => void) {
  saving.value = true
  try {
    await $api.patch(`/users/${props.user.uuid}/password`, form)
    notify.success(t('admin.user_password_updated'))
    form.password = ''
    form.password_confirm = ''
    passwordVisible.value = false
    resetForm()
    emit('changed')
  } catch (error) {
    notify.error(error, 'admin.invalid_data_short')
  } finally {
    saving.value = false
  }
}

function resetTwoFactor() {
  confirm.ask({
    header: t('admin.reset_2fa'),
    message: t('admin.reset_2fa_confirm'),
    acceptLabel: t('admin.reset_2fa'),
    danger: true,
    accept: async () => {
      try {
        await $api.delete(`/users/${props.user.uuid}/2fa`)
        notify.success(t('admin.reset_2fa_done'))
        emit('changed')
      } catch (error) {
        notify.error(error, 'admin.invalid_data_short')
      }
    },
  })
}

function closeSessions() {
  confirm.ask({
    header: t('admin.close_sessions'),
    message: t('admin.close_sessions_confirm'),
    acceptLabel: t('admin.close_sessions'),
    danger: true,
    accept: async () => {
      try {
        await $api.delete(`/users/${props.user.uuid}/sessions`)
        notify.success(t('admin.close_sessions_done'))
      } catch (error) {
        notify.error(error, 'admin.invalid_data_short')
      }
    },
  })
}
</script>

<style scoped>
.users-security__form {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.users-security__password {
  display: flex;
  gap: 8px;
}

.users-security__password :deep(.p-inputtext) {
  flex: 1;
  min-width: 0;
}

.users-security__divider {
  height: 1px;
  margin: 20px 0;
  background: var(--u-line);
}

.users-security__danger {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}
</style>
