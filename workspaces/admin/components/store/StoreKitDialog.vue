<template>
  <VeeForm v-slot="{ meta }" as="div">
    <UAccessScope entity="store_kit" :creating="!kit.id">
      <SectionedDialog v-model:visible="visible" v-model="section" :sections="sections" :header="t('admin.kit_dialog')" size="md" closable>
        <template #before>
          <LocaleEditorBar
            v-model="translations.locale"
            :locales="translations.locales"
            :status="translations.status"
            :isDefault="translations.isDefault"
            @copy="translations.copyFromDefault()"
          />
        </template>

        <template #main>
          <UFormField v-model="kit.name" name="name" :label="t('admin.name')" rules="required" v-slot="{ id, value, update, blur }">
            <InputText :id="id" :modelValue="value" @update:modelValue="update" @blur="blur()" />
          </UFormField>
          <UField :label="t('admin.servers')" required :error="kit.servers.length ? null : t('admin.servers_required')" v-slot="{ id }">
            <StoreServerPicker v-model="kit.servers" :inputId="id" :options="serverOptions" :placeholder="t('admin.choose_servers')" />
          </UField>
          <UField :label="t('admin.categories')" v-slot="{ id }">
            <StoreCategoryPicker v-model="kit.categories" :inputId="id" :placeholder="t('admin.choose_categories')" />
          </UField>
        </template>

        <template #content>
          <UField :label="t('admin.description')">
            <RichEditor v-model="kit.description" height="160px" />
          </UField>
        </template>

        <template #items>
          <UField :label="t('admin.products')">
            <StoreKitItems v-model="kit.items" />
          </UField>
        </template>

        <template #price>
          <div class="kit__pair">
            <UFormField
              v-model="kit.price"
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
              v-model="kit.sale"
              name="sale"
              :label="t('admin.sale')"
              rules="min_value:0|max_value:99"
              field="sale"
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
            v-model="kit.virtual_percent"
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
          <div class="kit__check">
            <Checkbox v-model="kit.hidden" inputId="kit-hidden" binary />
            <label for="kit-hidden">{{ t('admin.hidden_item') }}</label>
            <i
              v-tooltip.right="t('admin.hidden_item_hint')"
              class="pi pi-question-circle"
              role="img"
              tabindex="0"
              :aria-label="t('admin.hidden_item_hint')"
            />
          </div>
          <div class="kit__check">
            <Checkbox v-model="kit.giftable" inputId="kit-giftable" binary />
            <label for="kit-giftable">{{ t('admin.giftable') }}</label>
          </div>
        </template>

        <template #translation>
          <ContentTranslationFields :translations="translations" />
        </template>

        <template #footer>
          <Button :disabled="busy" :label="t('common.cancel')" severity="secondary" text @click="visible = false" />
          <Button
            :loading="busy"
            :disabled="!meta.valid || !kit.servers.length"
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
import { Form as VeeForm } from 'vee-validate'
import { blankKit } from '~/constants/store-kit'
import type { StoreEntity, StoreKit, StoreKitRow, StoreServer } from '~/types/store'

interface OpenDefaults {
  servers?: StoreServer[] | null
  categories?: StoreEntity[] | null
}

const props = defineProps<{ servers: StoreServer[] }>()
const emit = defineEmits<{ saved: [] }>()
const visible = defineModel<boolean>('visible', { default: false })

const { t } = useI18n()
const { $api } = useNuxtApp()
const notify = useNotify()
const translations = useContentTranslations('kit')
const createScope = useServerScope('panel.store.kits.create')
const updateScope = useServerScope('panel.store.kits.update')
const realDecimals = useRuntimeConfig().public.realDecimals

const kit = ref<StoreKit>(blankKit())
const section = ref('main')
const busy = ref(false)

const sections = computed(() => {
  const original = translations.isDefault
  return [
    { key: 'main', label: 'admin.section_main', icon: 'pi pi-info-circle', hidden: !original },
    { key: 'content', label: 'admin.section_content', icon: 'pi pi-align-left', hidden: !original },
    { key: 'items', label: 'admin.section_items', icon: 'pi pi-box', hidden: !original },
    { key: 'price', label: 'admin.section_price', icon: 'pi pi-wallet', hidden: !original },
    { key: 'translation', label: 'admin.section_translation', icon: 'pi pi-language', hidden: original },
  ]
})

const serverOptions = computed(() => {
  const scope = kit.value.id ? updateScope.value : createScope.value
  if (!scope) return props.servers
  const attached = kit.value.servers.map((server) => server.id)
  return props.servers.filter((server) => scope.includes(server.id) || attached.includes(server.id))
})

function kitFrom(data: StoreKitRow | null, defaults: OpenDefaults): StoreKit {
  const blank = blankKit()
  if (!data) return { ...blank, servers: defaults.servers || [], categories: defaults.categories || [] }
  const present = Object.keys(blank).filter((key) => data[key as keyof StoreKit] !== undefined)
  return { ...blank, ...Object.fromEntries(present.map((key) => [key, data[key as keyof StoreKit]])) }
}

async function open(row: StoreKitRow | null = null, defaults: OpenDefaults = {}) {
  busy.value = true
  try {
    const data = row ? (await $api.get<StoreKitRow>(`/store/kits/${row.id}`)).data : null
    section.value = 'main'
    kit.value = kitFrom(data, defaults)
    translations.attach(kit.value)
    await translations.load(row ? row.id : null)
    visible.value = true
  } catch (error) {
    notify.error(error)
  } finally {
    busy.value = false
  }
}

async function save() {
  if (hasIncompleteKitItems(kit.value)) {
    section.value = 'items'
    notify.error(null, 'admin.kit_items_incomplete')
    return
  }
  busy.value = true
  const creating = !kit.value.id
  try {
    const payload = storeKitPayload(kit.value)
    let id = kit.value.id
    if (creating) id = (await $api.post('/store/kits', payload)).data.id
    else await $api.patch(`/store/kits/${id}`, payload)
    await translations.save(id as number)
    notify.success(t(creating ? 'admin.kit_created' : 'admin.kit_updated'))
    visible.value = false
    emit('saved')
  } catch (error) {
    notify.error(error, 'admin.invalid_data')
  } finally {
    busy.value = false
  }
}

defineExpose({ open })
</script>

<style scoped>
.kit__pair {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 16px;
}

.kit__check {
  display: flex;
  align-items: center;
  gap: 10px;
}

.kit__check .pi {
  color: var(--u-ink-3);
  border-radius: 4px;
}
</style>
