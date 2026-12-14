<template>
  <VeeForm v-slot="{ meta }" as="div">
    <UsersGiveDialog v-model:visible="visible" :header="t('admin.give_group_dialog')" :valid="meta.valid" :saving="saving" @submit="submit">
      <UFormField v-model="form.server" name="server" :label="t('cabinet.server')" rules="required" v-slot="{ id, value, update, invalid }">
        <UsersEntitySelect :modelValue="value" :options="servers" :inputId="id" :invalid="invalid" autofocus @update:modelValue="update" />
      </UFormField>
      <UFormField v-model="form.group" name="group" :label="t('admin.group')" rules="required" v-slot="{ id, value, update, invalid }">
        <UsersEntitySelect
          :modelValue="value"
          :options="serverGroups"
          :inputId="id"
          :invalid="invalid"
          :disabled="!form.server"
          :placeholder="form.server ? undefined : t('admin.choose_server_first')"
          @update:modelValue="update"
        />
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
import type { DonateGroup, DonatePeriod, GroupGrantForm, UserServer } from '~/types/users'

const props = defineProps<{ servers: UserServer[]; groups: DonateGroup[]; periods: DonatePeriod[]; saving: boolean }>()
const emit = defineEmits<{ submit: [body: Record<string, unknown>] }>()
const visible = defineModel<boolean>('visible', { default: false })

const { t } = useI18n()

const blankForm = (): GroupGrantForm => ({ server: null, group: null, period: null })

const form = reactive<GroupGrantForm>(blankForm())

const serverGroups = computed(() =>
  form.server ? props.groups.filter((group) => group.servers?.some((server) => server.id === form.server?.id)) : [],
)

watch(visible, (open) => open && Object.assign(form, blankForm()))
watch(
  () => form.server,
  () => (form.group = null),
)

function submit() {
  emit('submit', { server_id: form.server?.id, period_id: form.period?.id, group_id: form.group?.id })
}
</script>
