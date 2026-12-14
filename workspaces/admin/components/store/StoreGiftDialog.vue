<template>
  <VeeForm v-slot="{ meta }" as="div">
    <SectionedDialog v-model:visible="visible" v-model="section" :sections="SECTIONS" :header="header" size="md" closable>
      <template #main>
        <UFormField
          v-model="gift.promocode"
          name="promocode"
          :label="t('admin.promocode')"
          rules="required"
          v-slot="{ id, value, update, blur }"
        >
          <InputText :id="id" :modelValue="value" autocomplete="off" @update:modelValue="update" @blur="blur()" />
        </UFormField>
        <UField :label="t('admin.expires')" v-slot="{ id }">
          <DatePicker v-model="gift.expires" :inputId="id" showTime showSeconds showButtonBar appendTo="body" />
        </UField>
        <UFormField
          v-model="gift.max_activations"
          name="max_activations"
          :label="t('admin.uses_count')"
          rules="min_value:1"
          v-slot="{ id, value, update, blur }"
        >
          <InputNumber :inputId="id" :modelValue="value" @update:modelValue="update" @input="update($event.value)" @blur="blur()" />
        </UFormField>
      </template>

      <template #issuance>
        <UFormField v-model="gift.type" name="type" :label="t('admin.type')" rules="required" v-slot="{ id, value, update }">
          <Select
            :inputId="id"
            :modelValue="value"
            :options="typeOptions"
            optionLabel="label"
            optionValue="value"
            appendTo="body"
            @update:modelValue="update"
          />
        </UFormField>
        <TransitionGroup name="u-list" tag="div" class="gift__fields">
          <UFormField
            v-if="has('period')"
            key="period"
            v-model="gift.period"
            name="period"
            :label="t('cabinet.period')"
            rules="required"
            v-slot="{ id, value, update }"
          >
            <Select
              :inputId="id"
              :modelValue="value"
              :options="references.periods"
              optionLabel="name"
              dataKey="id"
              appendTo="body"
              @update:modelValue="update"
            />
          </UFormField>
          <UFormField
            v-if="has('server')"
            key="server"
            v-model="gift.server"
            name="server"
            :label="t('cabinet.server')"
            rules="required"
            v-slot="{ id, value, update }"
          >
            <Select
              :inputId="id"
              :modelValue="value"
              :options="references.servers"
              optionLabel="name"
              dataKey="id"
              appendTo="body"
              @update:modelValue="update"
            >
              <template #option="{ option }">
                <span class="gift__option">
                  <IconAvatar :path="option.icon" />
                  <span>{{ option.name }} (#{{ option.id }})</span>
                </span>
              </template>
            </Select>
          </UFormField>
          <UFormField
            v-if="has('donate_group')"
            key="donate_group"
            v-model="gift.donate_group"
            name="donate_group"
            :label="t('cabinet.donate_group')"
            rules="required"
            v-slot="{ id, value, update }"
          >
            <Select
              :inputId="id"
              :modelValue="value"
              :options="references.donateGroups"
              optionLabel="name"
              dataKey="id"
              appendTo="body"
              @update:modelValue="update"
            >
              <template #option="{ option }">
                <span class="gift__option">
                  <IconAvatar :path="option.icon" />
                  <span>{{ option.name }} (#{{ option.id }})</span>
                </span>
              </template>
            </Select>
          </UFormField>
          <UFormField
            v-if="has('donate_permission')"
            key="donate_permission"
            v-model="gift.donate_permission"
            name="donate_permission"
            :label="t('cabinet.donate_permission')"
            rules="required"
            v-slot="{ id, value, update }"
          >
            <Select
              :inputId="id"
              :modelValue="value"
              :options="references.donatePermissions"
              optionLabel="name"
              dataKey="id"
              appendTo="body"
              @update:modelValue="update"
            >
              <template #option="{ option }">{{ option.name }} (#{{ option.id }})</template>
            </Select>
          </UFormField>
          <UFormField
            v-if="has('product')"
            key="product"
            v-model="gift.product"
            name="product"
            :label="t('cabinet.product')"
            rules="required"
            v-slot="{ id, value, update }"
          >
            <StoreEntitySearch :modelValue="value" :inputId="id" url="/store/products" @update:modelValue="update" />
          </UFormField>
          <UFormField
            v-if="has('kit')"
            key="kit"
            v-model="gift.kit"
            name="kit"
            :label="t('store.kit')"
            rules="required"
            v-slot="{ id, value, update }"
          >
            <StoreEntitySearch :modelValue="value" :inputId="id" url="/store/kits" @update:modelValue="update" />
          </UFormField>
          <UFormField
            v-if="has('amount')"
            key="amount"
            v-model="gift.amount"
            name="amount"
            :label="t('admin.quantity')"
            rules="required|min_value:1"
            v-slot="{ id, value, update, blur }"
          >
            <InputNumber :inputId="id" :modelValue="value" @update:modelValue="update" @input="update($event.value)" @blur="blur()" />
          </UFormField>
        </TransitionGroup>
      </template>

      <template #footer>
        <Button :disabled="busy" :label="t('common.cancel')" severity="secondary" text @click="visible = false" />
        <Button :loading="busy" :disabled="!meta.valid" :label="t('common.save')" icon="pi pi-check" @click="save" />
      </template>
    </SectionedDialog>
  </VeeForm>
</template>

<script setup lang="ts">
import { Form as VeeForm } from 'vee-validate'
import { GIFT_TYPES, blankGift } from '~/constants/gifts'
import type { Gift, GiftField, GiftReferences, GiftRow } from '~/types/gifts'

const SECTIONS = [
  { key: 'main', label: 'admin.section_main', icon: 'pi pi-info-circle' },
  { key: 'issuance', label: 'admin.section_issuance', icon: 'pi pi-gift' },
]

const props = defineProps<{ references: GiftReferences }>()
const emit = defineEmits<{ saved: [] }>()
const visible = defineModel<boolean>('visible', { default: false })

const { t } = useI18n()
const { $api } = useNuxtApp()
const notify = useNotify()

const gift = ref<Gift>(blankGift())
const header = useDialogHeader('admin.dialog_new_gift', visible, () => ({
  id: gift.value.id,
  editing: Boolean(gift.value.id),
  name: gift.value.promocode,
}))
const section = ref('main')
const busy = ref(false)

const typeOptions = computed(() => GIFT_TYPES.map((type) => ({ ...type, label: t(type.label) })))
const fields = computed(() => giftFields(gift.value))

const has = (field: GiftField) => fields.value.includes(field)

async function open(row: GiftRow | null = null) {
  busy.value = true
  try {
    gift.value = row ? giftFromApi((await $api.get<Partial<Gift>>(`/cabinet/gifts/${row.id}`)).data, props.references) : blankGift()
    section.value = 'main'
    visible.value = true
  } catch (error) {
    notify.error(error)
  } finally {
    busy.value = false
  }
}

async function save() {
  busy.value = true
  const creating = !gift.value.id
  try {
    const payload = giftPayload(gift.value)
    if (creating) await $api.post('/cabinet/gifts', payload)
    else await $api.patch(`/cabinet/gifts/${gift.value.id}`, payload)
    notify.success(t(creating ? 'admin.gift_created' : 'admin.gift_updated'))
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
.gift__fields {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.gift__option {
  display: inline-flex;
  align-items: center;
  gap: 8px;
}
</style>
