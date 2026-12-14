<template>
  <UPanel :title="t('updates.setup.title')" :subtitle="t('updates.setup.description')" :aria-busy="busy">
    <div class="updates-setup">
      <Transition name="u-rise">
        <UCallout v-if="error" tone="danger">{{ error }}</UCallout>
      </Transition>
      <ol class="updates-setup__steps">
        <li>{{ t('updates.setup.detect') }}</li>
        <li>{{ t('updates.setup.connect') }}</li>
        <li>{{ t('updates.setup.baseline') }}</li>
      </ol>
      <Transition name="u-rise">
        <div v-if="discovery" class="updates-setup__details">
          <div class="updates-setup__checks">
            <UListRow v-for="item in checks" :key="item.key" :title="t(`updates.setup.check.${item.key}`)">
              <template #end>
                <UPill :tone="checkTone(item.passed)" :label="t(checkLabel(item.passed))" />
              </template>
            </UListRow>
          </div>
          <UCallout v-if="working" tone="info" icon="pi pi-spin pi-spinner">{{ t('updates.setup.working') }}</UCallout>
          <template v-else-if="discovery.canConnect && discovery.mode === 'pm2'">
            <p class="updates-setup__text">{{ t('updates.setup.pm2') }}</p>
            <div v-if="canSetup" class="updates-setup__row">
              <Button :label="t('updates.setup.connect_button')" :loading="busy" @click="connect" />
            </div>
          </template>
          <template v-else-if="discovery.mode === 'container' || discovery.pterodactylAvailable">
            <div v-if="canSetup && !showPterodactyl" class="updates-setup__row">
              <Button :label="t('updates.ptero.choose')" severity="secondary" outlined @click="showPterodactyl = true" />
            </div>
            <UpdatesPterodactyl v-if="showPterodactyl && canSetup" @restarting="restarting" />
            <div v-if="showPterodactyl" class="updates-setup__row">
              <Button :label="t('common.back')" severity="secondary" text @click="showPterodactyl = false" />
            </div>
            <template v-if="!showPterodactyl && discovery.hostCommand">
              <p class="updates-setup__text">{{ t('updates.setup.host_description') }}</p>
              <pre class="updates-setup__command u-mono" tabindex="0">{{ discovery.hostCommand }}</pre>
              <p class="updates-setup__text">{{ t('updates.setup.host_done') }}</p>
            </template>
          </template>
          <p v-else-if="discovery.mode === 'pterodactyl'" class="updates-setup__text">{{ t('updates.ptero.managed') }}</p>
          <template v-else-if="discovery.mode === 'manual'">
            <p class="updates-setup__text">{{ t('updates.setup.restart_description') }}</p>
            <pre class="updates-setup__command u-mono" tabindex="0">{{ discovery.command }}</pre>
          </template>
          <UCallout v-if="discovery.checks.docker === false && discovery.checks.linux && !showPterodactyl" tone="warn">{{
            t('updates.setup.docker_required')
          }}</UCallout>
          <UCallout v-if="!discovery.checks.linux" tone="info">{{ t('updates.setup.linux_required') }}</UCallout>
        </div>
      </Transition>
    </div>
    <template #footer>
      <Button :label="t('updates.setup.check_button')" icon="pi pi-refresh" severity="secondary" outlined :loading="busy" @click="check" />
    </template>
  </UPanel>
</template>

<script setup lang="ts">
import { PERM_UPDATES_SETUP } from '~/constants/updates'
import { SETUP_CHECK_TONE } from '~/constants/status/updates'

const emit = defineEmits<{ connected: [] }>()

const { t } = useI18n()
const { canSetup } = useAccess({ canSetup: PERM_UPDATES_SETUP })
const { discovery, busy, error, showPterodactyl, working, checks, check, connect, restarting } = useUpdateSetup(() => emit('connected'))

const checkTone = (passed: boolean | null | undefined) =>
  passed === true ? SETUP_CHECK_TONE.passed : passed === null ? SETUP_CHECK_TONE.checking : SETUP_CHECK_TONE.failed
const checkLabel = (passed: boolean | null | undefined) =>
  passed === true ? 'updates.setup.available' : passed === null ? 'updates.setup.checking' : 'updates.setup.required'
</script>

<style scoped>
.updates-setup {
  display: flex;
  flex-direction: column;
  gap: 16px;
  min-width: 0;
}

.updates-setup__steps {
  margin: 0;
  padding-left: 20px;
  color: var(--u-ink-2);
  font-size: var(--u-t-sm);
  line-height: 1.75;
}

.updates-setup__details {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.updates-setup__checks {
  border: 1px solid var(--u-line);
  border-radius: var(--u-r-control);
  overflow: hidden;
}

.updates-setup__text {
  font-size: var(--u-t-sm);
  line-height: 1.5;
}

.updates-setup__row {
  display: flex;
  gap: 8px;
}

.updates-setup__command {
  margin: 0;
  padding: 12px 14px;
  border-radius: var(--u-r-control);
  background: var(--u-neutral-soft);
  font-size: var(--u-t-xs);
  line-height: 1.5;
  white-space: pre-wrap;
  overflow-wrap: anywhere;
}
</style>
