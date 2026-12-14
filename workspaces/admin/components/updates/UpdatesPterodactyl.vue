<template>
  <VeeForm v-slot="{ meta }" as="form" class="updates-ptero" :aria-busy="busy" @submit="inspect">
    <h3 class="updates-ptero__title">{{ t('updates.ptero.title') }}</h3>
    <p class="updates-ptero__text u-muted">{{ t('updates.ptero.description') }}</p>
    <Transition name="u-rise">
      <UCallout v-if="error" tone="danger">{{ error }}</UCallout>
    </Transition>
    <p v-if="restarting" class="updates-ptero__text" role="status">{{ t('updates.ptero.restarting') }}</p>
    <template v-else>
      <UFormField v-model="form.url" name="url" rules="required" :label="t('updates.ptero.url')" v-slot="{ id, value, update, blur }">
        <InputText
          :id="id"
          :modelValue="value"
          type="url"
          placeholder="https://panel.example.org"
          autocomplete="off"
          :disabled="busy"
          @update:modelValue="changed(update, $event)"
          @blur="blur"
        />
      </UFormField>
      <UFormField
        v-model="form.server"
        name="server"
        rules="required"
        :label="t('updates.ptero.server')"
        v-slot="{ id, value, update, blur }"
      >
        <InputText
          :id="id"
          :modelValue="value"
          placeholder="a1b2c3d4"
          autocomplete="off"
          :disabled="busy"
          @update:modelValue="changed(update, $event)"
          @blur="blur"
        />
      </UFormField>
      <UFormField
        v-model="form.token"
        name="token"
        rules="required"
        :label="t('updates.ptero.token')"
        :hint="t('updates.ptero.token_help')"
        v-slot="{ id, value, update, blur }"
      >
        <InputText
          :id="id"
          :modelValue="value"
          type="password"
          autocomplete="off"
          :disabled="busy"
          @update:modelValue="changed(update, $event)"
          @blur="blur"
        />
      </UFormField>
      <div class="updates-ptero__row">
        <Button type="submit" :label="t('updates.ptero.inspect')" :loading="busy" :disabled="!meta.valid" />
      </div>
      <Transition name="u-rise">
        <div v-if="plan" class="updates-ptero__plan" role="status">
          <p class="updates-ptero__name">{{ plan.name }}</p>
          <p class="updates-ptero__text">
            {{ t('updates.ptero.image') }} <code class="u-mono">{{ plan.image }}</code>
          </p>
          <template v-if="plan.allowed">
            <p class="updates-ptero__text u-muted">{{ t('updates.ptero.confirm_description') }}</p>
            <div class="updates-ptero__check">
              <Checkbox v-model="confirmed" :inputId="`${uid}-confirm`" binary />
              <label :for="`${uid}-confirm`">{{ t('updates.ptero.confirm') }}</label>
            </div>
            <div class="updates-ptero__row">
              <Button type="button" :label="t('updates.ptero.apply')" :disabled="!confirmed || busy" :loading="busy" @click="apply" />
            </div>
          </template>
          <UCallout v-else tone="warn">
            {{ t('updates.ptero.image_unavailable') }}
            <a :href="plan.eggUrl" target="_blank" rel="noopener noreferrer">{{ t('updates.ptero.egg') }}</a>
          </UCallout>
        </div>
      </Transition>
    </template>
  </VeeForm>
</template>

<script setup lang="ts">
import { Form as VeeForm } from 'vee-validate'

const emit = defineEmits<{ restarting: [] }>()

const { t } = useI18n()
const uid = useId()
const { form, plan, confirmed, busy, error, restarting, invalidate, inspect, apply } = useUpdatePterodactyl(() => emit('restarting'))

function changed(update: (value: string) => void, value: string | undefined) {
  update(value ?? '')
  invalidate()
}
</script>

<style scoped>
.updates-ptero {
  display: flex;
  flex-direction: column;
  gap: 16px;
  min-width: 0;
  padding: 16px;
  border: 1px solid var(--u-line);
  border-radius: var(--u-r-control);
}

.updates-ptero__title {
  font-size: var(--u-t-md);
}

.updates-ptero__text {
  font-size: var(--u-t-sm);
  line-height: 1.5;
}

.updates-ptero__row {
  display: flex;
  gap: 8px;
}

.updates-ptero__plan {
  display: flex;
  flex-direction: column;
  gap: 12px;
  padding-top: 16px;
  border-top: 1px solid var(--u-line);
}

.updates-ptero__name {
  font-weight: 600;
}

.updates-ptero__check {
  display: flex;
  align-items: center;
  gap: 10px;
  font-size: var(--u-t-sm);
}

.updates-ptero code {
  overflow-wrap: anywhere;
}
</style>
