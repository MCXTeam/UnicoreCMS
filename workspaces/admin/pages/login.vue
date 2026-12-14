<template>
  <VeeForm class="login" @submit="submit">
    <header class="login__head">
      <h1>{{ t('admin.login_welcome') }}</h1>
      <p class="u-muted">{{ t('admin.login_subtitle') }}</p>
    </header>

    <UFormField
      v-model="credentials.username_or_email"
      name="username_or_email"
      :label="t('auth.username_or_email')"
      rules="required|isUsernameOrEmail"
      v-slot="{ id, value, update, blur, invalid }"
    >
      <InputText
        :id="id"
        :modelValue="value"
        :invalid="invalid"
        :disabled="loading"
        autocomplete="username"
        @update:modelValue="update"
        @blur="blur"
      />
    </UFormField>
    <UFormField
      v-model="credentials.password"
      name="password"
      :label="t('auth.password')"
      rules="required"
      v-slot="{ id, value, update, blur, invalid }"
    >
      <Password
        :inputId="id"
        :modelValue="value"
        :invalid="invalid"
        :feedback="false"
        :disabled="loading"
        toggleMask
        fluid
        :inputProps="{ autocomplete: 'current-password' }"
        @update:modelValue="update"
        @blur="blur"
      />
    </UFormField>

    <Button type="submit" :label="t('header.login')" :loading="loading" fluid />

    <Dialog
      class="u-dialog-sm"
      v-model:visible="totpRequired"
      modal
      :closable="false"
      :closeOnEscape="false"
      :header="t('cabinet.two_factor')"
    >
      <UFormField v-model="credentials.totp" name="totp" :label="t('auth.totp_code')" rules="required" v-slot="{ value, update }">
        <InputOtp :modelValue="value" :length="TOTP_DIGITS" integerOnly class="login__otp" @update:modelValue="update" />
      </UFormField>
      <template #footer>
        <Button
          :label="t('header.login')"
          icon="pi pi-check"
          :loading="loading"
          :disabled="credentials.totp.length < TOTP_DIGITS"
          @click="submit"
        />
      </template>
    </Dialog>
  </VeeForm>
</template>

<script setup lang="ts">
import { Form as VeeForm } from 'vee-validate'
import { useReCaptcha } from 'vue-recaptcha-v3'
import { REQUIRE_2FA, TOTP_DIGITS } from 'unicore-common/auth'
import { serverMessage } from 'unicore-common/messages'
import { useAuthStore } from '~/stores/auth'

definePageMeta({ layout: 'auth' })

const authStore = useAuthStore()
const recaptcha = useReCaptcha()
const { t } = useI18n()
const { $api } = useNuxtApp()
const notify = useNotify()

useHead({ title: computed(() => t('panel.auth')) })

const loading = ref(false)
const totpRequired = ref(false)
const credentials = reactive({ username_or_email: '', password: '', totp: '' })

async function submit() {
  loading.value = true
  try {
    await recaptcha?.recaptchaLoaded?.()
    const token = await recaptcha?.executeRecaptcha?.('login')
    const { data } = await $api.post('/auth/login', credentials, { headers: { recaptcha: token } })
    authStore.adopt(data)
    await navigateTo('/')
  } catch (error) {
    if (serverMessage(error) === REQUIRE_2FA) totpRequired.value = true
    else notify.error(null, totpRequired.value ? 'auth.totp_wrong' : 'auth.wrong_credentials')
  } finally {
    loading.value = false
  }
}
</script>

<style scoped>
.login {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.login__head {
  margin-bottom: 4px;
}

.login__head p {
  margin-top: 4px;
  font-size: var(--u-t-sm);
}

.login__otp {
  justify-content: space-between;
}
</style>
