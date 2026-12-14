<template>
  <span class="referals-player">
    <SkinView2D class="referals-player__head" :width="size" :height="size" :skin="player?.skin" />
    <span class="referals-player__name">{{ player?.username }}</span>
  </span>
</template>

<script setup lang="ts">
import type { ReferalPlayer } from '~/types/referals'

withDefaults(defineProps<{ player?: ReferalPlayer | null; size?: number }>(), { player: null, size: 24 })
</script>

<style scoped>
.referals-player {
  display: inline-flex;
  align-items: center;
  gap: 10px;
  min-width: 0;
}

.referals-player__head {
  flex: none;
  border-radius: var(--u-r-tag);
  overflow: hidden;
  image-rendering: pixelated;
}

.referals-player__name {
  overflow: hidden;
  font-weight: 600;
  text-overflow: ellipsis;
  white-space: nowrap;
}
</style>
