<template>
  <div>
    <div class="mb-4">
      <h1>{{ $t('admin.password_change_title') }}</h1>
      <span class="text-color-secondary">{{ $t('admin.password_change_subtitle') }}</span>
    </div>

    <Form @submit="submit" v-slot="{ meta }" class="w-full">
      <Field
        v-model="form.password_old"
        name="password_old"
        :label="$t('cabinet.current_password')"
        rules="required"
        v-slot="{ value, errorMessage, handleChange, handleBlur }"
      >
        <div class="field p-fluid mb-3">
          <label for="password_old" class="block font-medium mb-2">{{ $t('cabinet.current_password') }}</label>
          <Password
            inputId="password_old"
            :feedback="false"
            :disabled="loading"
            :modelValue="value"
            @update:modelValue="handleChange"
            @blur="handleBlur"
            :placeholder="$t('cabinet.current_password')"
            :toggleMask="true"
            class="w-full"
            :class="errorMessage && 'p-invalid'"
            inputClass="w-full"
          />
          <small v-if="errorMessage" class="p-error">{{ errorMessage }}</small>
        </div>
      </Field>
      <Field
        v-model="form.password"
        name="password"
        :label="$t('auth.new_password')"
        rules="required|isStrongPassword"
        v-slot="{ value, errorMessage, handleChange, handleBlur }"
      >
        <div class="field p-fluid mb-3">
          <label for="password" class="block font-medium mb-2">{{ $t('auth.new_password') }}</label>
          <Password
            inputId="password"
            :feedback="false"
            :disabled="loading"
            :modelValue="value"
            @update:modelValue="handleChange"
            @blur="handleBlur"
            :placeholder="$t('auth.new_password')"
            :toggleMask="true"
            class="w-full"
            :class="errorMessage && 'p-invalid'"
            inputClass="w-full"
          />
          <small v-if="errorMessage" class="p-error">{{ errorMessage }}</small>
        </div>
      </Field>
      <Field
        v-model="form.password_confirm"
        name="password_confirm"
        :label="$t('cabinet.repeat_password')"
        rules="required|confirmed:@password"
        v-slot="{ value, errorMessage, handleChange, handleBlur }"
      >
        <div class="field p-fluid mb-3">
          <label for="password_confirm" class="block font-medium mb-2">{{ $t('cabinet.repeat_password') }}</label>
          <Password
            inputId="password_confirm"
            :feedback="false"
            :disabled="loading"
            :modelValue="value"
            @update:modelValue="handleChange"
            @blur="handleBlur"
            :placeholder="$t('cabinet.repeat_password')"
            :toggleMask="true"
            class="w-full"
            :class="errorMessage && 'p-invalid'"
            inputClass="w-full"
          />
          <small v-if="errorMessage" class="p-error">{{ errorMessage }}</small>
        </div>
      </Field>
      <Button
        :disabled="loading || !meta.valid"
        type="submit"
        :label="$t('auth.change_password')"
        class="w-full mt-2"
      ></Button>
    </Form>
  </div>
</template>

<script setup>
import { Form, Field } from 'vee-validate'
import { useToast } from 'primevue/usetoast'
import { useAuthStore } from '~/stores/auth'

definePageMeta({ layout: 'auth' })

const authStore = useAuthStore()
const toast = useToast()
const { $api, $t, $utils } = useNuxtApp()

useHead({ title: computed(() => $t('admin.password_change_title')) })

const loading = ref(false)
const form = reactive({
  password_old: '',
  password: '',
  password_confirm: '',
})

async function submit() {
  loading.value = true
  try {
    await $api.post('/cabinet/settings/password', { password_old: form.password_old, password: form.password })
    await authStore.fetchUser()
    toast.add({ severity: 'success', summary: $t('common.success'), detail: $t('cabinet.password_changed'), life: 3000 })
    await navigateTo('/')
  } catch (err) {
    $utils.notifyError(err, $t('cabinet.password_wrong'))
  } finally {
    loading.value = false
  }
}
</script>
