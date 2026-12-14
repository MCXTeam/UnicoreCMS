<template>
  <div class="u-field" :class="{ 'is-invalid': Boolean(error), 'is-locked': locked }">
    <div v-if="label || $slots.label" class="u-field__head">
      <label :for="inputId" class="u-field__label">
        <slot name="label">{{ label }}</slot>
        <span v-if="required" class="u-field__required" aria-hidden="true">*</span>
      </label>
      <Transition name="u-fade">
        <i v-if="locked" v-tooltip.top="lockReason" class="pi pi-lock u-field__lock" role="img" tabindex="0" :aria-label="lockReason" />
      </Transition>
      <slot name="label-end" />
    </div>
    <slot :id="inputId" :disabled="disabled || locked" :invalid="Boolean(error)" />
    <Transition name="u-rise">
      <p v-if="error" class="u-field__error" role="alert">
        <i class="pi pi-exclamation-circle" aria-hidden="true" />
        {{ error }}
      </p>
    </Transition>
    <Transition name="u-fade">
      <p v-if="locked && !label && !$slots.label" class="u-field__hint u-field__lock-note">
        <i class="pi pi-lock" aria-hidden="true" />
        {{ lockReason }}
      </p>
    </Transition>
    <p v-if="hint && !error" class="u-field__hint">{{ hint }}</p>
  </div>
</template>

<script setup lang="ts">
import { usePermissions, type AccessRequirement } from '~/composables/useAccess'
import { usePermissionCatalog } from '~/composables/usePermissionCatalog'
import { ACCESS_SCOPE_KEY } from '~/constants/access-scope'

const props = withDefaults(
  defineProps<{
    label?: string
    hint?: string
    error?: string | null
    required?: boolean
    disabled?: boolean
    field?: string
    perm?: AccessRequirement
    id?: string
  }>(),
  { label: undefined, hint: undefined, error: null, field: undefined, perm: undefined, id: undefined },
)

const { t } = useI18n()
const { can, missingFieldPermission } = usePermissions()
const { label: permissionLabel } = usePermissionCatalog()
const scope = inject(ACCESS_SCOPE_KEY, null)
const fallbackId = useId()

const inputId = computed(() => props.id || fallbackId)

const missingPermission = computed<string | null>(() => {
  if (props.perm && !can(props.perm)) return [props.perm].flat()[0]
  if (props.field && scope) return missingFieldPermission(scope.entity, props.field, scope.creating.value)
  return null
})

const locked = computed(() => Boolean(missingPermission.value) || Boolean(scope?.locked.value))

const lockReason = computed(() =>
  missingPermission.value
    ? t('admin.access_requires', { permission: permissionLabel(missingPermission.value) })
    : t('admin.field_forbidden'),
)
</script>

<style scoped>
.u-field {
  display: flex;
  flex-direction: column;
  gap: 6px;
  min-width: 0;
}

.u-field__head {
  display: flex;
  align-items: center;
  gap: 6px;
  min-height: 18px;
}

.u-field__label {
  font-size: var(--u-t-sm);
  font-weight: 550;
  color: var(--u-ink);
}

.u-field__required {
  margin-left: 2px;
  color: var(--u-danger-text);
}

.u-field__lock {
  font-size: var(--u-t-xs);
  color: var(--u-ink-3);
  border-radius: var(--u-r-tag);
  cursor: help;
}

.u-field__hint {
  font-size: var(--u-t-xs);
  line-height: 1.4;
  color: var(--u-ink-2);
}

.u-field__lock-note {
  display: flex;
  align-items: center;
  gap: 6px;
}

.u-field__lock-note .pi {
  font-size: 11px;
  color: var(--u-ink-3);
}

.u-field__error {
  display: flex;
  align-items: center;
  gap: 6px;
  font-size: var(--u-t-xs);
  color: var(--u-danger-text);
}

.u-field.is-invalid :slotted(.p-inputtext),
.u-field.is-invalid :slotted(.p-select),
.u-field.is-invalid :slotted(.p-multiselect),
.u-field.is-invalid :slotted(.p-inputnumber-input) {
  border-color: var(--u-danger);
}
</style>
