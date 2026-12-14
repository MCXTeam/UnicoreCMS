<template>
  <div class="settings">
    <div class="settings__grid">
      <UPanel :title="t('punishments.game_sale')">
        <div class="settings__form">
          <p class="u-muted settings__hint">{{ t('punishments.game_sale_hint') }}</p>
          <UField v-slot="{ id }">
            <div class="settings__check">
              <ToggleSwitch v-model="defaults.gameUnbanEnabled" :inputId="id" />
              <label :for="id">{{ t('punishments.sale_enabled') }}</label>
            </div>
          </UField>
          <UField :label="t('punishments.default_price')" v-slot="{ id }">
            <InputNumber
              v-model="defaults.gameUnbanPrice"
              :inputId="id"
              :min="0"
              :max="PUNISHMENT_PRICE_MAX"
              :maxFractionDigits="PUNISHMENT_PRICE_FRACTION_DIGITS"
            />
          </UField>
          <div>
            <Button :loading="busy" :label="t('common.save')" icon="pi pi-check" @click="saveDefaults" />
          </div>
        </div>
      </UPanel>

      <UPanel :title="t('punishments.server_rule')">
        <div class="settings__form">
          <UField :label="t('punishments.scope')" v-slot="{ id }">
            <Select
              v-model="serverId"
              :inputId="id"
              :options="state.options.value.servers"
              optionLabel="name"
              optionValue="id"
              @change="selectServer"
            />
          </UField>
          <UField :label="t('punishments.sale_enabled')" v-slot="{ id }">
            <Select
              v-model="serverRule.enabled"
              :inputId="id"
              :options="saleOptions"
              optionLabel="label"
              optionValue="value"
              :placeholder="t('punishments.inherit')"
              :disabled="!serverId"
            />
          </UField>
          <UField :label="t('punishments.price_override')" v-slot="{ id }">
            <InputNumber
              v-model="serverRule.price"
              :inputId="id"
              :min="0"
              :max="PUNISHMENT_PRICE_MAX"
              :maxFractionDigits="PUNISHMENT_PRICE_FRACTION_DIGITS"
              :disabled="!serverId"
            />
          </UField>
          <div>
            <Button :loading="busy" :disabled="!serverId" :label="t('common.save')" icon="pi pi-check" @click="saveServer" />
          </div>
        </div>
      </UPanel>
    </div>

    <Transition name="u-rise">
      <UCallout v-if="failure" tone="danger">{{ failure }}</UCallout>
    </Transition>

    <p class="u-muted">
      {{ t('punishments.account_sale_hint') }}
      <NuxtLink to="/config">{{ t('admin.menu_settings') }}</NuxtLink>
    </p>
  </div>
</template>

<script setup lang="ts">
import { PUNISHMENT_DEFAULT_PRICE, PUNISHMENT_PRICE_FRACTION_DIGITS, PUNISHMENT_PRICE_MAX } from '~/constants/punishments'
import type { PunishmentAdmin } from '~/composables/usePunishmentAdmin'
import type { PunishmentUnbanRule } from '~/types/punishments'
import { saleRuleOptions } from '~/utils/punishments'

const { state } = defineProps<{ state: PunishmentAdmin }>()

const { t } = useI18n()
const notify = useNotify()

const blankRule = (): PunishmentUnbanRule => ({ enabled: null, price: null })

const defaults = reactive({
  gameUnbanEnabled: Boolean(state.options.value.settings?.gameUnbanEnabled),
  gameUnbanPrice: state.options.value.settings?.gameUnbanPrice ?? PUNISHMENT_DEFAULT_PRICE,
})
const serverId = ref('')
const serverRule = ref<PunishmentUnbanRule>(blankRule())
const busy = ref(false)
const failure = ref('')

const saleOptions = computed(() => saleRuleOptions(t))

function selectServer() {
  serverRule.value = { ...(state.options.value.settings?.servers?.[serverId.value] || blankRule()) }
}

async function save(path: string, body: unknown) {
  if (busy.value) return

  busy.value = true

  try {
    await state.action('put', path, body)
    failure.value = ''
    notify.success(t('admin.saved'))
  } catch {
    failure.value = state.error.value
  } finally {
    busy.value = false
  }
}

const saveDefaults = () => save('/settings', defaults)

const saveServer = () => save('/settings/server', { serverId: serverId.value, ...serverRule.value })
</script>

<style scoped>
.settings {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.settings__grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(min(100%, 320px), 1fr));
  gap: 16px;
}

.settings__form {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.settings__hint {
  font-size: var(--u-t-sm);
}

.settings__check {
  display: flex;
  align-items: center;
  gap: 10px;
}

.settings__form :deep(.p-select),
.settings__form :deep(.p-inputnumber) {
  width: 100%;
}
</style>
