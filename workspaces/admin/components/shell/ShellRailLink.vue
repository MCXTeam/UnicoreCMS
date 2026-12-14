<template>
  <NuxtLink
    :to="to"
    class="rail-link"
    :class="{ 'is-active': active }"
    :aria-current="active ? 'page' : undefined"
    :aria-label="count ? `${label}, ${t('admin.attention_badge', { count })}` : undefined"
  >
    <i :class="icon" aria-hidden="true" />
    <span class="rail-link__label">{{ label }}</span>
    <Transition name="u-fade">
      <UCount v-if="count && tone" class="rail-link__count" :value="count" :tone="tone" :surface="surface" />
    </Transition>
  </NuxtLink>
</template>

<script setup lang="ts">
import type { AttentionTone } from '~/types/ui'

defineProps<{
  to: string
  icon: string
  label: string
  active: boolean
  count?: number
  tone?: AttentionTone
  surface: 'canvas' | 'shell'
}>()

const { t } = useI18n()
</script>

<style scoped>
.rail-link {
  --rail-gap: 16px;
  --rail-pad: 10px;
  position: relative;
  display: flex;
  align-items: center;
  gap: 10px;
  height: 34px;
  padding: 0 var(--rail-pad);
  margin-right: var(--rail-gap);
  border-radius: var(--u-r-control);
  color: var(--u-shell-ink);
  font-size: var(--u-t-md);
  text-decoration: none;
  transition:
    background var(--u-dur) var(--u-ease),
    color var(--u-dur) var(--u-ease),
    margin var(--u-dur) var(--u-ease),
    border-radius var(--u-dur) var(--u-ease);
}

.rail-link:hover {
  background: var(--u-shell-raised);
  color: var(--u-shell-strong);
  text-decoration: none;
}

.rail-link i {
  width: 18px;
  font-size: 15px;
  text-align: center;
  color: var(--u-shell-mute);
  transition: color var(--u-dur) var(--u-ease);
}

.rail-link:hover i {
  color: var(--u-shell-ink);
}

.rail-link__label {
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.rail-link__count {
  margin-left: auto;
}

.rail-link.is-active {
  margin-right: 0;
  padding-right: calc(var(--rail-pad) + var(--rail-gap));
  border-radius: var(--u-r-control) 0 0 var(--u-r-control);
  background: var(--u-canvas);
  color: var(--u-accent-text);
  font-weight: 600;
}

.rail-link.is-active i {
  color: var(--u-accent-text);
}

.rail-link.is-active::before,
.rail-link.is-active::after {
  content: '';
  position: absolute;
  right: 0;
  width: var(--u-r-control);
  height: var(--u-r-control);
  pointer-events: none;
  background: radial-gradient(circle at 0 0, transparent calc(var(--u-r-control) - 0.5px), var(--u-canvas) var(--u-r-control));
}

.rail-link.is-active::before {
  top: calc(var(--u-r-control) * -1);
  transform: scaleY(-1);
}

.rail-link.is-active::after {
  bottom: calc(var(--u-r-control) * -1);
}

@media (max-width: 900px) {
  .rail-link.is-active {
    margin-right: var(--rail-gap);
    padding-right: var(--rail-pad);
    border-radius: var(--u-r-control);
    background: var(--u-shell-raised);
    color: var(--u-shell-strong);
  }

  .rail-link.is-active i {
    color: var(--u-shell-ok);
  }

  .rail-link.is-active::before,
  .rail-link.is-active::after {
    display: none;
  }
}
</style>
