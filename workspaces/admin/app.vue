<template>
  <NuxtLayout>
    <NuxtPage />
  </NuxtLayout>
  <Toast :position="toastPosition" :closeButtonProps="{ autofocus: false }" />
  <ConfirmDialog class="u-dialog-sm" />
</template>

<script setup lang="ts">
import { TOAST_NARROW_QUERY, TOAST_POSITION } from '~/constants/feedback'

const { sitename } = useRuntimeConfig().public
const narrow = useMediaQuery(TOAST_NARROW_QUERY)
const toastPosition = computed(() => (narrow.value ? TOAST_POSITION.narrow : TOAST_POSITION.wide))

useHead({ titleTemplate: `%s - ${sitename}` })
</script>
