<template>
  <VeeForm v-slot="{ meta }" as="div">
    <UAccessScope entity="user" creating>
      <SectionedDialog
        v-model:visible="visible"
        v-model="section"
        :sections="sections"
        :header="t('admin.user_create_dialog')"
        size="sm"
        closable
      >
        <template #main>
          <UFormField
            v-model="user.username"
            name="username"
            :label="t('admin.username')"
            rules="required|isUsername"
            field="username"
            v-slot="{ id, value, update, blur, disabled }"
          >
            <InputText :id="id" :modelValue="value" :disabled="disabled" autocomplete="off" @update:modelValue="update" @blur="blur" />
          </UFormField>
          <UFormField
            v-model="user.email"
            name="email"
            label="Email"
            :rules="canEdit('user', 'email', true) ? 'required|email' : ''"
            field="email"
            v-slot="{ id, value, update, blur, disabled }"
          >
            <InputText
              :id="id"
              :modelValue="value"
              :disabled="disabled"
              type="email"
              autocomplete="off"
              @update:modelValue="update"
              @blur="blur"
            />
          </UFormField>
          <UField field="activated" v-slot="{ id, disabled }">
            <div class="user-create__check">
              <Checkbox v-model="user.activated" :inputId="id" binary :disabled="disabled" />
              <label :for="id">{{ t('admin.activated_email') }}</label>
            </div>
          </UField>
          <UFormField
            v-model="user.password"
            name="password"
            :label="t('auth.password')"
            rules="required|isStrongPassword:@username,@email"
            v-slot="{ id, value, update, blur }"
          >
            <div class="user-create__password">
              <InputText
                :id="id"
                :modelValue="value"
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
            v-model="passwordConfirm"
            name="password_confirm"
            :label="t('auth.password_confirm')"
            rules="required|confirmed:@password"
            v-slot="{ id, value, update, blur }"
          >
            <InputText :id="id" :modelValue="value" type="password" autocomplete="new-password" @update:modelValue="update" @blur="blur" />
          </UFormField>
        </template>

        <template #access>
          <UField :label="t('admin.roles')" field="roles" v-slot="{ id, disabled }">
            <MultiSelect
              v-model="user.roles"
              :inputId="id"
              display="chip"
              filter
              :disabled="disabled"
              :options="roleOptions"
              optionDisabled="locked"
              optionLabel="name"
              optionValue="id"
              :placeholder="t('admin.choose_roles')"
            />
          </UField>
          <UField field="roles" v-slot="{ disabled }">
            <PermissionsPicker v-model="user.perms" :label="t('admin.rights')" :disabled="disabled" />
          </UField>
          <UField v-if="canEdit('user', 'superuser', true)" field="superuser" v-slot="{ id }">
            <div class="user-create__check">
              <Checkbox v-model="user.superuser" :inputId="id" binary />
              <label :for="id">{{ t('admin.superuser') }}</label>
            </div>
          </UField>
        </template>

        <template #footer>
          <Button :disabled="saving" :label="t('common.cancel')" severity="secondary" text @click="visible = false" />
          <Button :loading="saving" :disabled="!meta.valid" :label="t('common.save')" icon="pi pi-check" @click="save" />
        </template>
      </SectionedDialog>
    </UAccessScope>
  </VeeForm>
</template>

<script setup lang="ts">
import { generatePassword } from 'unicore-common/password'
import { Form as VeeForm } from 'vee-validate'
import { usePermissions } from '~/composables/useAccess'

interface RoleOption {
  id: string
  name: string
  important?: boolean
  grantable?: boolean
}

const props = defineProps<{ roles: RoleOption[] }>()
const emit = defineEmits<{ created: [] }>()
const visible = defineModel<boolean>('visible', { default: false })

const SECTIONS = [
  { key: 'main', label: 'admin.section_main', icon: 'pi pi-info-circle' },
  { key: 'access', label: 'admin.roles_and_rights', icon: 'pi pi-key' },
]

const { t } = useI18n()
const { $api } = useNuxtApp()
const notify = useNotify()
const { canEdit } = usePermissions()

const blankUser = () => ({
  username: '',
  email: '',
  activated: true,
  roles: ['default'],
  perms: [] as string[],
  superuser: false,
  password: '',
})

const section = ref('main')
const sections = SECTIONS
const user = ref(blankUser())
const passwordConfirm = ref('')
const passwordVisible = ref(false)
const saving = ref(false)

const roleOptions = computed(() => props.roles.map((role) => ({ ...role, locked: role.important || role.grantable === false })))

watch(visible, (open) => {
  if (!open) return
  user.value = blankUser()
  passwordConfirm.value = ''
  passwordVisible.value = false
})

function generate(update: (value: string) => void) {
  const password = generatePassword()
  passwordConfirm.value = password
  passwordVisible.value = true
  update(password)
}

async function save() {
  saving.value = true
  try {
    await $api.post('/users', user.value)
    notify.success(t('admin.user_created'))
    visible.value = false
    emit('created')
  } catch (error) {
    notify.error(error, 'admin.invalid_data')
  } finally {
    saving.value = false
  }
}
</script>

<style scoped>
.user-create__check {
  display: flex;
  align-items: center;
  gap: 10px;
}

.user-create__password {
  display: flex;
  gap: 8px;
}

.user-create__password :deep(.p-inputtext) {
  flex: 1;
  min-width: 0;
}
</style>
