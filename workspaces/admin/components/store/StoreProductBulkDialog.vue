<template>
  <VeeForm v-slot="{ meta }" as="div">
    <UAccessScope entity="store_product">
      <Dialog class="u-dialog-md" v-model:visible="visible" modal :closable="false" :header="t('admin.products_bulk_dialog')">
        <div class="bulk">
          <UField :label="t('admin.servers')" v-slot="{ id }">
            <StoreServerPicker
              v-model="draft.servers"
              :inputId="id"
              :options="serverOptions"
              :placeholder="draft.servers.length ? t('admin.choose_servers') : t('admin.unchanged')"
            />
          </UField>
          <UField :label="t('admin.categories')" v-slot="{ id }">
            <StoreCategoryPicker
              v-model="draft.categories"
              :inputId="id"
              :placeholder="draft.categories.length ? t('admin.choose_categories') : t('admin.unchanged')"
            />
          </UField>
          <div class="bulk__row">
            <UFormField
              v-model="draft.price"
              name="price"
              :label="t('admin.price')"
              rules="min:0.01"
              field="price"
              v-slot="{ id, value, update, blur, disabled }"
            >
              <InputNumber
                :inputId="id"
                :modelValue="value"
                :disabled="disabled"
                :placeholder="t('admin.unchanged')"
                mode="decimal"
                :minFractionDigits="realDecimals"
                :maxFractionDigits="realDecimals"
                @update:modelValue="update"
                @input="update($event.value)"
                @blur="blur()"
              />
            </UFormField>
            <UFormField
              v-model="draft.sale"
              name="sale"
              :label="t('admin.sale')"
              rules="min_value:0|max_value:99"
              field="price"
              v-slot="{ id, value, update, blur, disabled }"
            >
              <InputNumber
                :inputId="id"
                :modelValue="value"
                :disabled="disabled"
                suffix=" %"
                :placeholder="t('admin.unchanged')"
                :useGrouping="false"
                @update:modelValue="update"
                @input="update($event.value)"
                @blur="blur()"
              />
            </UFormField>
          </div>
        </div>
        <template #footer>
          <Button :disabled="saving" :label="t('common.cancel')" icon="pi pi-times" severity="secondary" text @click="visible = false" />
          <Button :loading="saving" :disabled="!meta.valid" :label="t('common.save')" icon="pi pi-check" @click="confirmSave" />
        </template>
      </Dialog>
    </UAccessScope>
  </VeeForm>
</template>

<script setup lang="ts">
import { Form as VeeForm } from 'vee-validate'
import type { StoreEntity, StoreProductRow, StoreServer } from '~/types/store'

const props = defineProps<{ selected: StoreProductRow[]; servers: StoreServer[] }>()
const emit = defineEmits<{ done: [] }>()
const visible = defineModel<boolean>('visible', { default: false })

const { t } = useI18n()
const { $api } = useNuxtApp()
const notify = useNotify()
const confirm = useConfirmAction()
const scope = useServerScope('panel.store.products.update.many')
const realDecimals = useRuntimeConfig().public.realDecimals

const blankDraft = () => ({
  price: null as number | null,
  sale: null as number | null,
  servers: [] as StoreServer[],
  categories: [] as StoreEntity[],
})

const draft = ref(blankDraft())
const saving = ref(false)

const serverOptions = computed(() => {
  if (!scope.value) return props.servers
  const attached = props.selected.flatMap((product) => (product.servers || []).map((server) => server.id))
  return props.servers.filter((server) => scope.value?.includes(server.id) || attached.includes(server.id))
})

watch(visible, (open) => {
  if (open) draft.value = blankDraft()
})

function payloadFor(product: StoreProductRow) {
  const { servers, categories, price, sale } = draft.value
  const payload: Record<string, unknown> = { id: product.id }
  if (servers.length) payload.servers = servers.map((server) => server.id)
  if (categories.length) payload.categories = categories.map((category) => category.id)
  if (price) payload.price = price
  if (sale || sale === 0) payload.sale = sale
  return payload
}

function confirmSave() {
  confirm.ask({
    header: t('admin.edit_many', { count: props.selected.length }),
    accept: async () => {
      saving.value = true
      try {
        await $api.patch('/store/products/bulk', { products: props.selected.map(payloadFor) })
        notify.success(t('admin.products_updated'))
        visible.value = false
        emit('done')
      } catch (error) {
        notify.error(error, 'admin.invalid_data')
      } finally {
        saving.value = false
      }
    },
  })
}
</script>

<style scoped>
.bulk {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.bulk__row {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 16px;
}
</style>
