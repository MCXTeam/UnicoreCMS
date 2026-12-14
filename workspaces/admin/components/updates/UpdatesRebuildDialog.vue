<template>
  <Dialog class="u-dialog-md" v-model:visible="visible" modal :header="t('admin.rebuild_title')">
    <div class="updates-rebuild">
      <p class="updates-rebuild__hint u-muted">{{ t('admin.rebuild_hint') }}</p>
      <div class="updates-rebuild__controls">
        <div v-for="side in THEME_SIDES" :key="side" class="updates-rebuild__check">
          <Checkbox
            v-model="sides[side]"
            :inputId="`${uid}-${side}`"
            binary
            :pt="side === THEME_SIDES[0] ? { input: { autofocus: true } } : undefined"
            :disabled="rebuild.running"
          />
          <label :for="`${uid}-${side}`">{{ t(`admin.rebuild_${side}`) }}</label>
        </div>
        <Transition name="u-fade" mode="out-in">
          <UPill v-if="rebuild.running" key="running" tone="info" :label="t('admin.rebuild_running', { side: rebuild.side || '—' })" />
          <UPill v-else-if="rebuild.ok === true" key="done" tone="done" :label="t('admin.rebuild_done')" />
          <UPill v-else-if="rebuild.ok === false" key="failed" tone="error" :label="rebuild.error || t('admin.rebuild_failed')" />
        </Transition>
      </div>
      <Transition name="u-rise">
        <UCallout v-if="rebuild.ok === true && !rebuild.running" tone="warn">{{ t('admin.rebuild_restart_hint') }}</UCallout>
      </Transition>
      <pre class="updates-rebuild__log u-mono" tabindex="0">{{ rebuild.log.join('\n') || t('admin.rebuild_log_empty') }}</pre>
    </div>
    <template #footer>
      <Button :label="t('common.close')" severity="secondary" text @click="visible = false" />
      <Button
        v-if="rebuild.running"
        :label="t('admin.rebuild_stop')"
        icon="pi pi-stop"
        severity="danger"
        text
        :loading="starting"
        @click="stop()"
      />
      <Button v-else :label="t('admin.rebuild_start')" icon="pi pi-sync" :loading="starting" :disabled="!chosen.length" @click="start()" />
    </template>
  </Dialog>
</template>

<script setup lang="ts">
import { THEME_SIDES, type ThemeSide } from '~/constants/extensions'

const props = defineProps<{ preset?: ThemeSide[] | null }>()
const visible = defineModel<boolean>('visible', { default: false })

const { t } = useI18n()
const uid = useId()

const { rebuild, sides, chosen, starting, start, stop } = useRebuild(
  visible,
  toRef(() => props.preset ?? null),
)
</script>

<style scoped>
.updates-rebuild {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.updates-rebuild__hint {
  font-size: var(--u-t-sm);
  line-height: 1.5;
}

.updates-rebuild__controls {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 8px 20px;
}

.updates-rebuild__check {
  display: flex;
  align-items: center;
  gap: 10px;
}

.updates-rebuild__log {
  max-height: 320px;
  margin: 0;
  padding: 12px 14px;
  overflow: auto;
  border-radius: var(--u-r-control);
  background: var(--u-neutral-soft);
  font-size: var(--u-t-xs);
  line-height: 1.5;
  white-space: pre-wrap;
  overflow-wrap: anywhere;
}
</style>
