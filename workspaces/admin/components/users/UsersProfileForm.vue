<template>
  <UCan perm="panel.users.update">
    <VeeForm v-slot="{ meta }" as="div" class="users-form">
      <UAccessScope entity="user">
        <UPanel :title="t('admin.profile_of', { username: user.username })">
          <div class="users-form__fields">
            <UFormField
              v-model="draft.username"
              name="username"
              :label="t('admin.username')"
              rules="required|isUsername"
              field="username"
              v-slot="{ id, value, update, blur, disabled }"
            >
              <InputText :id="id" :modelValue="value" :disabled="disabled" autocomplete="off" @update:modelValue="update" @blur="blur" />
            </UFormField>
            <UFormField
              v-model="draft.email"
              name="email"
              label="Email"
              rules="email"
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
              <div class="users-form__check">
                <Checkbox v-model="draft.activated" :inputId="id" binary :disabled="disabled" />
                <label :for="id">{{ t('admin.activated_email') }}</label>
              </div>
            </UField>
          </div>
        </UPanel>

        <UPanel :title="t('admin.roles_and_rights')">
          <div class="users-form__fields">
            <UField :label="t('admin.manual_roles')" field="roles" v-slot="{ id, disabled }">
              <MultiSelect
                v-model="draft.roles"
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
            <UField v-if="user.donate_roles?.length" :label="t('admin.donate_roles')" :hint="t('admin.donate_roles_hint')">
              <div class="users-form__pills">
                <UPill v-for="role in user.donate_roles" :key="role.id" tone="info" icon="pi pi-star" :label="role.name" />
              </div>
            </UField>
            <UCallout v-if="user.legacy_roles?.length" tone="warn">{{ t('admin.legacy_roles_hint') }}</UCallout>
            <UField field="roles" v-slot="{ disabled }">
              <PermissionsPicker v-model="draft.perms" :label="t('admin.rights')" :disabled="disabled" />
            </UField>
            <UField v-if="canEdit('user', 'superuser')" field="superuser" v-slot="{ id }">
              <div class="users-form__check">
                <Checkbox v-model="draft.superuser" :inputId="id" binary />
                <label :for="id">{{ t('admin.superuser') }}</label>
              </div>
            </UField>
          </div>
          <template #footer>
            <Button
              class="users-form__save"
              :loading="saving"
              :disabled="!meta.valid"
              :label="t('common.save')"
              icon="pi pi-check"
              @click="save"
            />
          </template>
        </UPanel>
      </UAccessScope>
    </VeeForm>
  </UCan>
</template>

<script setup lang="ts">
import { Form as VeeForm } from 'vee-validate'
import { usePermissions } from '~/composables/useAccess'
import type { UserProfile, UserRole } from '~/types/users'

const props = defineProps<{ user: UserProfile; roles: UserRole[] }>()
const emit = defineEmits<{ saved: [] }>()

const { t } = useI18n()
const { $api } = useNuxtApp()
const notify = useNotify()
const { canEdit } = usePermissions()

const saving = ref(false)
const draft = reactive({
  username: '',
  email: null as string | null,
  activated: false,
  superuser: false,
  roles: [] as string[],
  perms: [] as string[],
})

const roleOptions = computed(() => props.roles.map((role) => ({ ...role, locked: role.important || role.grantable === false })))

function manualRoleIds(user: UserProfile) {
  return user.manual_roles ?? props.roles.filter((role) => user.roles.some((owned) => owned.id === role.id)).map((role) => role.id)
}

function syncDraft(user: UserProfile) {
  draft.username = user.username
  draft.email = user.email
  draft.activated = user.activated
  draft.superuser = Boolean(user.superuser)
  draft.roles = manualRoleIds(user)
  draft.perms = [...(user.perms ?? [])]
}

watch(() => props.user, syncDraft, { immediate: true })

async function save() {
  saving.value = true
  try {
    await $api.patch(`/users/${props.user.uuid}`, {
      username: draft.username,
      email: draft.email,
      ...(canEdit('user', 'superuser') ? { superuser: draft.superuser } : {}),
      activated: draft.activated,
      roles: draft.roles,
      perms: draft.perms,
    })
    notify.success(t('admin.profile_updated'))
    emit('saved')
  } catch (error) {
    notify.error(error, 'admin.profile_update_error')
  } finally {
    saving.value = false
  }
}
</script>

<style scoped>
.users-form {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.users-form__fields {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.users-form__check {
  display: flex;
  align-items: center;
  gap: 10px;
}

.users-form__pills {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

.users-form__save {
  margin-left: auto;
}
</style>
