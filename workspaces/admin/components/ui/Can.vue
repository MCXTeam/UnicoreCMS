<template>
  <slot v-if="allowed" :allowed="allowed" />
  <slot v-else name="denied" />
</template>

<script setup lang="ts">
import { usePermissions, type AccessMode, type AccessRequirement, type ServerScopeArg } from '~/composables/useAccess'

const props = withDefaults(defineProps<{ perm: AccessRequirement; mode?: AccessMode; servers?: ServerScopeArg }>(), {
  mode: 'any',
  servers: undefined,
})

const { can, canOn } = usePermissions()

const allowed = computed(() => {
  if (props.servers === undefined) return can(props.perm, props.mode)
  const permissions = [props.perm].flat()
  const check = (permission: string) => canOn(permission, props.servers)
  return props.mode === 'all' ? permissions.every(check) : permissions.some(check)
})
</script>
