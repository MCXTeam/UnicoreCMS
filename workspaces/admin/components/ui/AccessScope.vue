<template>
  <slot />
</template>

<script setup lang="ts">
import type { PermissionEntity } from 'unicore-common/permissions'
import { ACCESS_SCOPE_KEY } from '~/constants/access-scope'

const props = withDefaults(defineProps<{ entity: PermissionEntity; creating?: boolean; locked?: boolean }>(), {
  creating: false,
  locked: false,
})

provide(ACCESS_SCOPE_KEY, {
  entity: props.entity,
  creating: toRef(props, 'creating'),
  locked: toRef(props, 'locked'),
})
</script>
