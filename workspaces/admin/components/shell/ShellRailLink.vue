<template>
  <NuxtLink :to="to" class="rail-link" :class="{ 'is-active': active }" :aria-current="active ? 'page' : undefined">
    <i :class="icon" aria-hidden="true" />
    <span class="rail-link__label">{{ label }}</span>
    <span v-if="count" class="rail-link__count" :class="tone && `is-${tone}`">{{ count }}</span>
  </NuxtLink>
</template>

<script setup lang="ts">
defineProps<{
  to: string
  icon: string
  label: string
  active: boolean
  count?: number
  tone?: 'warn' | 'danger'
}>()
</script>

<style scoped>
.rail-link {
  position: relative;
  display: flex;
  align-items: center;
  gap: 10px;
  height: 34px;
  padding: 0 10px;
  margin-right: 16px;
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
  min-width: 20px;
  height: 20px;
  padding: 0 6px;
  border-radius: 6px;
  display: grid;
  place-items: center;
  font-size: 11px;
  font-weight: 600;
  font-variant-numeric: tabular-nums;
  background: var(--u-shell-raised);
  color: var(--u-shell-ink);
}

.rail-link__count.is-warn {
  background: var(--u-shell-warn-soft);
  color: var(--u-shell-warn);
}

.rail-link__count.is-danger {
  background: var(--u-shell-danger-soft);
  color: var(--u-shell-danger);
}

.rail-link.is-active {
  margin-right: 0;
  border-radius: var(--u-r-control) 0 0 var(--u-r-control);
  background: var(--u-canvas);
  color: var(--u-accent-text);
  font-weight: 600;
}

.rail-link.is-active i {
  color: var(--u-accent-text);
}

.rail-link.is-active .rail-link__count {
  background: var(--u-accent-soft);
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
    margin-right: 16px;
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
