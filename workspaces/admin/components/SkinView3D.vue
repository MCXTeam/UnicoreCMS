<template>
  <canvas ref="canvas" />
</template>

<script setup lang="ts">
import * as skinview3d from 'skinview3d'
import type { SkinAsset } from '~/types/users'

type SkinAnimation = 'rotate' | 'walk' | 'run' | null

const props = withDefaults(defineProps<{ width?: number; height?: number; skin?: SkinAsset | null; cloak?: SkinAsset | null }>(), {
  width: 300,
  height: 400,
  skin: null,
  cloak: null,
})

const apiBaseurl = useRuntimeConfig().public.apiBaseurl
const canvas = ref<HTMLCanvasElement>()
let viewer: skinview3d.SkinViewer | null = null

function loadSkin() {
  const url = skinAssetUrl(apiBaseurl, props.skin)
  if (url) viewer?.loadSkin(url)
}

function loadCloak() {
  const url = skinAssetUrl(apiBaseurl, props.cloak, null)
  if (url) viewer?.loadCape(url)
  else viewer?.loadCape(null)
}

function setAnimation(animation: SkinAnimation) {
  if (!viewer) return

  viewer.autoRotate = animation === 'rotate'

  switch (animation) {
    case 'walk':
      viewer.animation = new skinview3d.WalkingAnimation()
      break
    case 'run':
      viewer.animation = new skinview3d.RunningAnimation()
      break
    default:
      viewer.animation = null
  }
}

onMounted(() => {
  viewer = new skinview3d.SkinViewer({ canvas: canvas.value, width: props.width, height: props.height })
  viewer.controls.enableRotate = true
  viewer.controls.enableZoom = false
  viewer.controls.enablePan = false
  loadSkin()
  loadCloak()
})

onBeforeUnmount(() => {
  viewer?.dispose()
  viewer = null
})

watch(() => props.skin?.file, loadSkin)
watch(() => props.cloak?.file, loadCloak)
watch(
  () => props.width,
  (width) => viewer && (viewer.width = width),
)
watch(
  () => props.height,
  (height) => viewer && (viewer.height = height),
)

defineExpose({ setAnimation })
</script>
