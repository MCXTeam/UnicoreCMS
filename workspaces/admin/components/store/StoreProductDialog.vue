<template>
  <VeeForm v-slot="{ meta }" as="div">
    <UAccessScope entity="store_product" :creating="!product.id">
      <SectionedDialog
        v-model:visible="visible"
        v-model="section"
        :sections="sections"
        :header="t('admin.product_dialog')"
        size="md"
        closable
      >
        <template #before>
          <UCallout v-if="formError" tone="danger" class="product__notice">
            <span>{{ formError }}</span>
            <Button
              v-if="!formReady"
              :disabled="busy"
              :label="t('admin.retry')"
              icon="pi pi-refresh"
              text
              size="small"
              @click="loadExtensions"
            />
          </UCallout>
          <LocaleEditorBar
            v-model="translations.locale"
            :locales="translations.locales"
            :status="translations.status"
            :isDefault="translations.isDefault"
            @copy="translations.copyFromDefault()"
          />
        </template>

        <template #main>
          <UFormField v-model="product.name" name="name" :label="t('admin.name')" rules="required" v-slot="{ id, value, update, blur }">
            <InputText :id="id" :modelValue="value" @update:modelValue="update" @blur="blur()" />
          </UFormField>
          <UFormField
            v-model="product.give_method"
            name="give_method"
            :label="t('admin.type')"
            rules="required"
            v-slot="{ id, value, update }"
          >
            <Select
              :inputId="id"
              :modelValue="value"
              :options="giveMethods"
              optionLabel="label"
              optionValue="value"
              appendTo="body"
              @update:modelValue="update"
            />
          </UFormField>
          <template v-if="product.give_method === GIVE_ITEM">
            <UFormField
              v-model="product.item_id"
              name="item_id"
              :label="t('admin.item_id')"
              rules="required"
              v-slot="{ id, value, update, blur }"
            >
              <InputText :id="id" :modelValue="value" @update:modelValue="update" @blur="blur()" />
            </UFormField>
            <UCollapse v-model="nbtOpen" :title="t('admin.nbt_tags')">
              <InputText v-model="product.nbt" :aria-label="t('admin.nbt_tags')" />
            </UCollapse>
          </template>
          <template v-else>
            <UFormField
              v-model="product.commands"
              name="commands"
              :label="t('admin.commands')"
              rules="required"
              field="commands"
              v-slot="{ id, value, update, disabled }"
            >
              <AutoComplete
                :inputId="id"
                :modelValue="value ?? undefined"
                :disabled="disabled"
                multiple
                :typeahead="false"
                @update:modelValue="update"
              />
            </UFormField>
            <UCollapse :title="t('admin.variables')">
              <ul class="product__variables">
                <li v-for="variable in VARIABLES" :key="variable.name">
                  <code>{{ variable.name }}</code>
                  <span>{{ t(variable.label) }}</span>
                </li>
              </ul>
            </UCollapse>
          </template>
          <UFormField
            v-model="product.multiple_of"
            name="multiple_of"
            :label="t('admin.quantity_multiple')"
            rules="min_value:1"
            :hint="t('admin.quantity_multiple_hint')"
            v-slot="{ id, value, update, blur }"
          >
            <InputNumber :inputId="id" :modelValue="value" @update:modelValue="update" @input="update($event.value)" @blur="blur()" />
          </UFormField>
        </template>

        <template #content>
          <UField :label="t('admin.description')">
            <RichEditor v-model="product.description" height="160px" />
          </UField>
          <UField :label="t('admin.servers')" required :error="product.servers.length ? null : t('admin.servers_required')" v-slot="{ id }">
            <StoreServerPicker v-model="product.servers" :inputId="id" :options="serverOptions" :placeholder="t('admin.choose_servers')" />
          </UField>
          <UField :label="t('admin.categories')" v-slot="{ id }">
            <StoreCategoryPicker v-model="product.categories" :inputId="id" :placeholder="t('admin.choose_categories')" />
          </UField>
        </template>

        <template #price>
          <div class="product__pair">
            <UFormField
              v-model="product.price"
              name="price"
              :label="t('admin.price')"
              rules="required|min:0.01"
              field="price"
              v-slot="{ id, value, update, blur, disabled }"
            >
              <InputNumber
                :inputId="id"
                :modelValue="value"
                :disabled="disabled"
                mode="decimal"
                :minFractionDigits="realDecimals"
                :maxFractionDigits="realDecimals"
                @update:modelValue="update"
                @input="update($event.value)"
                @blur="blur()"
              />
            </UFormField>
            <UFormField
              v-model="product.sale"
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
                :useGrouping="false"
                @update:modelValue="update"
                @input="update($event.value)"
                @blur="blur()"
              />
            </UFormField>
          </div>
          <UFormField
            v-model="product.virtual_percent"
            name="virtual_percent"
            :label="t('admin.virtual_percent')"
            rules="min_value:0|max_value:100"
            :hint="t('admin.virtual_percent_hint')"
            v-slot="{ id, value, update, blur }"
          >
            <InputNumber
              :inputId="id"
              :modelValue="value"
              suffix=" %"
              :useGrouping="false"
              @update:modelValue="update"
              @input="update($event.value)"
              @blur="blur()"
            />
          </UFormField>
          <div class="product__check">
            <Checkbox v-model="product.hidden" inputId="product-hidden" binary />
            <label for="product-hidden">{{ t('admin.hidden_item') }}</label>
            <i
              v-tooltip.right="t('admin.hidden_item_hint')"
              class="pi pi-question-circle"
              role="img"
              tabindex="0"
              :aria-label="t('admin.hidden_item_hint')"
            />
          </div>
          <div class="product__check">
            <Checkbox v-model="product.giftable" inputId="product-giftable" binary />
            <label for="product-giftable">{{ t('admin.giftable') }}</label>
          </div>
        </template>

        <template #translation>
          <ContentTranslationFields :translations="translations" />
        </template>

        <template #after>
          <div v-show="translations.isDefault && section === 'main'" class="product__extensions">
            <ExtensionSlot
              v-if="extensionForm"
              :key="generation"
              name="store.product.form"
              :form="extensionForm.context"
              :product="product"
              :disabled="busy"
            />
          </div>
        </template>

        <template #footer>
          <Button :disabled="busy" :label="t('common.cancel')" icon="pi pi-times" severity="secondary" text @click="visible = false" />
          <Button
            :loading="busy"
            :disabled="!formReady || !meta.valid || !product.servers.length"
            :label="t('common.save')"
            icon="pi pi-check"
            @click="save"
          />
        </template>
      </SectionedDialog>
    </UAccessScope>
  </VeeForm>
</template>

<script setup lang="ts">
import { AdminFormError, createAdminForm } from 'unicore-api/admin'
import { Form as VeeForm } from 'vee-validate'
import { GIVE_ITEM, GIVE_METHODS, VARIABLES, blankProduct } from '~/constants/store-product'
import type { StoreEntity, StoreProduct, StoreProductRow, StoreServer } from '~/types/store'

interface OpenDefaults {
  servers?: StoreServer[] | null
  categories?: StoreEntity[] | null
}

const EXTENSION_ERRORS: Record<string, string> = {
  save: 'admin.extension_form_save_failed',
  load: 'admin.extension_form_load_failed',
}

const props = defineProps<{ servers: StoreServer[] }>()
const emit = defineEmits<{ saved: [] }>()
const visible = defineModel<boolean>('visible', { default: false })

const { t } = useI18n()
const { $api } = useNuxtApp()
const notify = useNotify()
const translations = useContentTranslations('product')
const createScope = useServerScope('panel.store.products.create')
const updateScope = useServerScope('panel.store.products.update')
const realDecimals = useRuntimeConfig().public.realDecimals

const product = ref<StoreProduct>(blankProduct())
const section = ref('main')
const nbtOpen = ref(false)
const busy = ref(false)
const generation = ref(0)
const extensionForm = shallowRef<ReturnType<typeof createAdminForm> | null>(null)
const formReady = ref(false)
const formError = ref<string | null>(null)
const savedPayload = ref<string | null>(null)

const giveMethods = computed(() => GIVE_METHODS.map((method) => ({ ...method, label: t(method.label) })))

const sections = computed(() => {
  const original = translations.isDefault
  return [
    { key: 'main', label: 'admin.section_main', icon: 'pi pi-info-circle', hidden: !original },
    { key: 'content', label: 'admin.section_content', icon: 'pi pi-align-left', hidden: !original },
    { key: 'price', label: 'admin.section_price', icon: 'pi pi-wallet', hidden: !original },
    { key: 'translation', label: 'admin.section_translation', icon: 'pi pi-language', hidden: original },
  ]
})

const serverOptions = computed(() => {
  const scope = product.value.id ? updateScope.value : createScope.value
  if (!scope) return props.servers
  const attached = product.value.servers.map((server) => server.id)
  return props.servers.filter((server) => scope.includes(server.id) || attached.includes(server.id))
})

watch(visible, (open) => {
  if (!open) disposeForm()
})

onBeforeUnmount(disposeForm)

function disposeForm() {
  generation.value++
  extensionForm.value?.dispose()
  extensionForm.value = null
  formReady.value = false
  formError.value = null
  savedPayload.value = null
  busy.value = false
}

async function loadExtensions() {
  const form = extensionForm.value
  if (!form) return
  busy.value = true
  formError.value = null
  try {
    await form.load()
    if (extensionForm.value === form) formReady.value = true
  } catch (error) {
    if (extensionForm.value === form) {
      formError.value = t('admin.extension_form_load_failed', { module: (error as AdminFormError).moduleId })
      formReady.value = false
    }
  } finally {
    if (extensionForm.value === form) busy.value = false
  }
}

function productFrom(row: StoreProductRow | null, defaults: OpenDefaults): StoreProduct {
  const blank = blankProduct()
  if (!row) return { ...blank, servers: defaults.servers || [], categories: defaults.categories || [] }
  const present = Object.keys(blank).filter((key) => row[key as keyof StoreProduct] !== undefined)
  const picked = Object.fromEntries(present.map((key) => [key, row[key as keyof StoreProduct]]))
  const attached = (row.servers || []).map((server) => server.id)
  return { ...blank, ...picked, servers: props.servers.filter((server) => attached.includes(server.id)) }
}

async function open(row: StoreProductRow | null = null, defaults: OpenDefaults = {}) {
  disposeForm()
  const current = generation.value
  busy.value = true
  section.value = 'main'
  product.value = productFrom(row, defaults)
  translations.attach(product.value)
  try {
    await translations.load(row ? row.id : null)
  } catch (error) {
    if (current === generation.value) {
      busy.value = false
      notify.error(error)
    }
    return
  }
  if (current !== generation.value) return
  extensionForm.value = markRaw(
    createAdminForm('store.product', () => ({ id: product.value.id, mode: product.value.id ? 'edit' : 'create', value: product.value })),
  )
  nbtOpen.value = Boolean(product.value.nbt)
  visible.value = true
  await nextTick()
  await loadExtensions()
}

async function persistProduct(): Promise<number> {
  const { id, ...rest } = product.value
  const payload = { ...rest, servers: rest.servers.map((server) => server.id), categories: rest.categories.map((category) => category.id) }
  const serialized = JSON.stringify(payload)
  if (savedPayload.value !== serialized) {
    if (id === null) product.value.id = (await $api.post('/store/products', payload)).data.id
    else await $api.patch(`/store/products/${id}`, payload)
    savedPayload.value = serialized
  }
  return product.value.id as number
}

function failExtension(error: AdminFormError) {
  section.value = 'main'
  if (error.phase === 'load') formReady.value = false
  formError.value = t(EXTENSION_ERRORS[error.phase] ?? 'admin.extension_form_invalid', { module: error.moduleId })
}

async function save() {
  if (busy.value || !formReady.value || !extensionForm.value) return
  busy.value = true
  formError.value = null
  const creating = !product.value.id
  try {
    await extensionForm.value.validate()
    const id = await persistProduct()
    await translations.save(id)
    await extensionForm.value.save()
    notify.success(t(creating ? 'admin.product_created' : 'admin.product_updated'))
    visible.value = false
    emit('saved')
  } catch (error) {
    if (error instanceof AdminFormError) failExtension(error)
    else notify.error(error, 'admin.invalid_data')
  } finally {
    busy.value = false
  }
}

defineExpose({ open })
</script>

<style scoped>
.product__extensions {
  padding: 0 20px 16px;
}

.product__notice {
  margin-bottom: 12px;
}

.product__variables {
  display: grid;
  gap: 6px;
  margin: 0;
  padding: 0;
  list-style: none;
  font-size: var(--u-t-sm);
  color: var(--u-ink-2);
}

.product__variables li {
  display: flex;
  flex-wrap: wrap;
  align-items: baseline;
  gap: 4px 10px;
}

.product__variables code {
  color: var(--u-ink);
}

.product__pair {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 16px;
}

.product__check {
  display: flex;
  align-items: center;
  gap: 10px;
}

.product__check .pi {
  color: var(--u-ink-3);
  border-radius: 4px;
}
</style>
