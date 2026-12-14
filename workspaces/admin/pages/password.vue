<template>
  <VeeForm class="password" @submit="submit">
    <header class="password__head">
      <h1>{{ t('admin.password_change_title') }}</h1>
      <p class="u-muted">{{ t('admin.password_change_subtitle') }}</p>
    </header>

    <UFormField
      v-model="form.password_old"
      name="password_old"
      :label="t('cabinet.current_password')"
      rules="required"
      v-slot="{ id, value, update, blur }"
    >
      <Password
        :inputId="id"
        :modelValue="value"
        :feedback="false"
        :disabled="loading"
        toggleMask
        fluid
        :inputProps="{ autocomplete: 'current-password' }"
        @update:modelValue="update"
        @blur="blur"
      />
    </UFormField>
    <UFormField
      v-model="form.password"
      name="password"
      :label="t('auth.new_password')"
      rules="required|isStrongPassword"
      v-slot="{ id, value, update, blur }"
    >
      <Password
        :inputId="id"
        :modelValue="value"
        :feedback="false"
        :disabled="loading"
        toggleMask
        fluid
        :inputProps="{ autocomplete: 'new-password' }"
        @update:modelValue="update"
        @blur="blur"
      />
    </UFormField>
    <UFormField
      v-model="form.password_confirm"
      name="password_confirm"
      :label="t('cabinet.repeat_password')"
      rules="required|confirmed:@password"
      v-slot="{ id, value, update, blur }"
    >
      <Password
        :inputId="id"
        :modelValue="value"
        :feedback="false"
        :disabled="loading"
        toggleMask
        fluid
        :inputProps="{ autocomplete: 'new-password' }"
        @update:modelValue="update"
        @blur="blur"
      />
    </UFormField>

    <Button type="submit" :label="t('auth.change_password')" :loading="loading" />
  </VeeForm>
</template>

<script setup lang="ts">
import { Form as VeeForm } from 'vee-validate'
import { useAuthStore } from '~/stores/auth'

definePageMeta({ layout: 'auth' })

const authStore = useAuthStore()
const { t } = useI18n()
const { $api } = useNuxtApp()
const notify = useNotify()

useHead({ title: computed(() => t('admin.password_change_title')) })

const loading = ref(false)
const form = reactive({ password_old: '', password: '', password_confirm: '' })

async function submit() {
  loading.value = true
  try {
    await $api.post('/cabinet/settings/password', { password_old: form.password_old, password: form.password })
    await authStore.fetchUser()
    notify.success(t('cabinet.password_changed'), t('common.success'))
    await navigateTo('/')
  } catch (error) {
    notify.error(error, 'cabinet.password_wrong')
  } finally {
    loading.value = false
  }
}
</script>

<style scoped>
.password {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.password__head {
  margin-bottom: 4px;
}

.password__head p {
  margin-top: 4px;
  font-size: var(--u-t-sm);
}
</style>
