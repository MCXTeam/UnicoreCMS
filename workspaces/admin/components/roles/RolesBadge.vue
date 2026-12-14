<template>
  <span :class="badgeClass" :style="badgeStyle">
    <img v-if="role.badge_image" :src="`${apiUrl}/${role.badge_image}`" :alt="label" />
    <template v-else>{{ label }}</template>
  </span>
</template>

<script setup lang="ts">
import { roleBadgeClass, roleBadgeStyle, type RoleAppearance } from 'unicore-common/roles'

const props = defineProps<{ role: RoleAppearance }>()

const { t } = useI18n()
const apiUrl = useRuntimeConfig().public.apiBaseurl

const label = computed(() => props.role.name || t('admin.role_preview_name'))
const badgeClass = computed(() => roleBadgeClass(props.role))
const badgeStyle = computed(() => roleBadgeStyle(props.role, `${apiUrl}/`))
</script>
