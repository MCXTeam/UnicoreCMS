<template>
  <div ref="host" :style="`max-width: ${width}px; max-height: ${height}px`" />
</template>

<script setup lang="ts">
import { SkinViewer2D } from '~/libs/skinview2d'
import type { SkinAsset } from '~/types/users'

const props = withDefaults(defineProps<{ width?: number; height?: number; skin?: SkinAsset | null }>(), {
  width: 64,
  height: 64,
  skin: null,
})

const apiBaseurl = useRuntimeConfig().public.apiBaseurl
const host = ref<HTMLElement>()

function render() {
  if (!host.value) return

  new SkinViewer2D({
    domElement: host.value,
    skinUrl: skinAssetUrl(apiBaseurl, props.skin) as string,
    width: props.width,
    height: props.height,
  })
}

onMounted(render)
watch(() => [props.skin?.file, props.width, props.height], render)
</script>
