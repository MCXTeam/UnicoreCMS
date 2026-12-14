<template>
  <VeeForm v-slot="{ meta }" as="div">
    <UsersGiveDialog
      v-model:visible="visible"
      :header="t('admin.give_permission_dialog')"
      :valid="meta.valid"
      :saving="saving"
      @submit="submit"
    >
      <UFormField
        v-model="form.permission"
        name="permission"
        :label="t('admin.right')"
        rules="required"
        v-slot="{ id, value, update, invalid }"
      >
        <UsersEntitySelect
          :modelValue="value"
          :options="permissions"
          :inputId="id"
          :invalid="invalid"
          :withIcon="false"
          autofocus
          @update:modelValue="update"
        />
      </UFormField>
      <UFormField
        v-if="needsServer"
        v-model="form.server"
        name="server"
        :label="t('cabinet.server')"
        rules="required"
        v-slot="{ id, value, update, invalid }"
      >
        <UsersEntitySelect :modelValue="value" :options="permissionServers" :inputId="id" :invalid="invalid" @update:modelValue="update" />
      </UFormField>
      <UFormField v-model="form.period" name="period" :label="t('cabinet.period')" rules="required" v-slot="{ id, value, update, invalid }">
        <UsersEntitySelect
          :modelValue="value"
          :options="periods"
          :inputId="id"
          :invalid="invalid"
          :withIcon="false"
          :withId="false"
          @update:modelValue="update"
        />
      </UFormField>
    </UsersGiveDialog>
  </VeeForm>
</template>

<script setup lang="ts">
import { Form as VeeForm } from 'vee-validate'
import { WEB_PERMISSION_TYPE } from '~/constants/users'
import type { DonatePeriod, DonatePermission, PermissionGrantForm, UserServer } from '~/types/users'

const props = defineProps<{ servers: UserServer[]; permissions: DonatePermission[]; periods: DonatePeriod[]; saving: boolean }>()
const emit = defineEmits<{ submit: [body: Record<string, unknown>] }>()
const visible = defineModel<boolean>('visible', { default: false })

const { t } = useI18n()

const blankForm = (): PermissionGrantForm => ({ permission: null, server: null, period: null })

const form = reactive<PermissionGrantForm>(blankForm())

const needsServer = computed(() => Boolean(form.permission) && form.permission?.type !== WEB_PERMISSION_TYPE)

const permissionServers = computed(() => {
  const restricted = form.permission?.servers

  return restricted?.length ? props.servers.filter((server) => restricted.some((entry) => entry.id === server.id)) : props.servers
})

watch(visible, (open) => open && Object.assign(form, blankForm()))
watch(
  () => form.permission,
  () => (form.server = null),
)

function submit() {
  emit('submit', {
    period_id: form.period?.id,
    permission_id: form.permission?.id,
    ...(needsServer.value ? { server_id: form.server?.id } : {}),
  })
}
</script>
