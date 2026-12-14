<template>
  <VeeForm v-slot="{ meta }" as="div">
    <UsersGiveDialog v-model:visible="visible" :header="t(config.headerKey)" :valid="meta.valid" :saving="saving" @submit="submit">
      <UFormField v-model="form.server" name="server" :label="t('cabinet.server')" rules="required" v-slot="{ id, value, update, invalid }">
        <UsersEntitySelect :modelValue="value" :options="servers" :inputId="id" :invalid="invalid" autofocus @update:modelValue="update" />
      </UFormField>
      <UFormField v-model="form.item" name="item" :label="t(config.labelKey)" rules="required" v-slot="{ id, value, update, invalid }">
        <AutoComplete
          :modelValue="value"
          :inputId="id"
          :suggestions="suggestions"
          :disabled="!form.server"
          :invalid="invalid"
          :placeholder="form.server ? undefined : t('admin.choose_server_first')"
          optionLabel="name"
          dropdown
          @update:modelValue="update"
          @complete="search($event.query)"
        >
          <template #option="{ option }">
            <UsersEntityLabel :entity="option" withId />
          </template>
        </AutoComplete>
      </UFormField>
      <UFormField
        v-if="kind === 'product'"
        v-model="form.amount"
        name="amount"
        :label="t('admin.quantity')"
        rules="required|min_value:1"
        v-slot="{ id, value, update, blur, invalid }"
      >
        <InputNumber :modelValue="value" :inputId="id" :invalid="invalid" :min="1" @update:modelValue="update" @blur="blur" />
      </UFormField>
    </UsersGiveDialog>
  </VeeForm>
</template>

<script setup lang="ts">
import { Form as VeeForm } from 'vee-validate'
import { USER_STOCK } from '~/constants/users'
import type { StockGrantForm, StockKind, StockKit, StockProduct, UserServer } from '~/types/users'

const props = defineProps<{ kind: StockKind; servers: UserServer[]; saving: boolean }>()
const emit = defineEmits<{ submit: [body: Record<string, unknown>] }>()
const visible = defineModel<boolean>('visible', { default: false })

const { t } = useI18n()
const { $api } = useNuxtApp()
const notify = useNotify()

const config = computed(() => USER_STOCK[props.kind])

const blankForm = (): StockGrantForm => ({ server: null, item: null, amount: null })

const form = reactive<StockGrantForm>(blankForm())
const suggestions = ref<(StockProduct | StockKit)[]>([])

async function search(query: string) {
  try {
    const params = { search: query.trim(), ...(form.server ? { 'filter[servers]': form.server.id } : {}) }
    suggestions.value = (await $api.get(config.value.searchUrl, { params })).data.data
  } catch (error) {
    notify.error(error)
  }
}

watch(visible, (open) => open && Object.assign(form, blankForm()))
watch(
  () => form.server,
  () => {
    form.item = null
    suggestions.value = []
  },
)

function submit() {
  emit('submit', {
    server_id: form.server?.id,
    ...(props.kind === 'product' ? { product_id: form.item?.id, amount: form.amount } : { kit_id: form.item?.id }),
  })
}
</script>
