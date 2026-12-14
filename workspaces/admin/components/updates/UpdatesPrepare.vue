<template>
  <UPanel flush>
    <div class="updates-prepare__section">
      <p class="updates-prepare__text u-muted">{{ t('updates.description') }}</p>
    </div>
    <UFigures v-if="status.installation">
      <UFigure
        v-for="part in COMPONENT_PARTS"
        :key="part"
        :label="t(`updates.part.${part}`)"
        :value="status.installation.components[part].version"
      />
    </UFigures>
    <div class="updates-prepare__section">
      <div class="updates-prepare__release">
        <UField :label="t('updates.release')" v-slot="{ id }">
          <Select
            v-model="release"
            :inputId="id"
            :options="releases"
            optionLabel="name"
            optionValue="id"
            :placeholder="t('updates.select_release')"
          />
        </UField>
        <Button
          :label="t('updates.discover')"
          icon="pi pi-search"
          severity="secondary"
          outlined
          :loading="busy"
          @click="state.discover()"
        />
      </div>
      <Transition name="u-rise">
        <UCollapse v-if="releaseNotes" v-model="notesOpen" :title="t('updates.release_notes')">
          <pre class="updates-prepare__notes">{{ releaseNotes }}</pre>
        </UCollapse>
      </Transition>
      <template v-if="canPrepare">
        <template v-if="!status.installation">
          <p class="updates-prepare__text">{{ t('updates.adopt_description') }}</p>
          <div class="updates-prepare__row">
            <Button :label="t('updates.compare_baseline')" :disabled="!release || blocked" @click="state.action('adopt', { release })" />
          </div>
          <Transition name="u-rise">
            <div v-if="adoption" class="updates-prepare__baseline">
              <p class="updates-prepare__text">
                {{ t('updates.baseline_result', { matching: adoption.matching, total: adoption.total }) }}
              </p>
              <ul v-if="adoption.changes.length" class="updates-prepare__files u-mono">
                <li v-for="path in adoption.changes" :key="path">{{ path }}</li>
              </ul>
              <div class="updates-prepare__row">
                <Button
                  :label="t('updates.confirm_baseline')"
                  :disabled="blocked"
                  @click="state.action('adopt', { release, fingerprint: adoption.fingerprint })"
                />
              </div>
            </div>
          </Transition>
        </template>
        <template v-else>
          <div class="updates-prepare__parts" role="group" :aria-labelledby="`${uid}-parts`">
            <span :id="`${uid}-parts`" class="updates-prepare__label">{{ t('updates.components') }}</span>
            <div v-for="part in COMPONENT_PARTS" :key="part" class="updates-prepare__check">
              <Checkbox v-model="selected" :inputId="`${uid}-${part}`" :value="part" />
              <label :for="`${uid}-${part}`">{{ t(`updates.part.${part}`) }}</label>
            </div>
          </div>
          <div class="updates-prepare__row">
            <Button
              :label="t('updates.prepare')"
              :disabled="!release || !selected.length || blocked || outstanding"
              @click="state.action('plan', { release, selected })"
            />
          </div>
        </template>
      </template>
    </div>
  </UPanel>
</template>

<script setup lang="ts">
import { COMPONENT_PARTS, type ComponentPart } from '~/constants/extensions'
import { PERM_UPDATES_PREPARE } from '~/constants/updates'
import type { UpdatesState } from '~/composables/useUpdates'

const props = defineProps<{ state: UpdatesState }>()

const { t } = useI18n()
const uid = useId()
const { canPrepare } = useAccess({ canPrepare: PERM_UPDATES_PREPARE })
const { status, releases, busy, blocked, outstanding, adoption } = props.state

const release = ref('')
const notesOpen = ref(false)
const selected = ref<ComponentPart[]>([...COMPONENT_PARTS])

const releaseNotes = computed(() => releases.value.find((item) => item.id === release.value)?.notes || '')
</script>

<style scoped>
.updates-prepare__section {
  display: flex;
  flex-direction: column;
  gap: 16px;
  padding: 18px;
}

.updates-prepare__text {
  font-size: var(--u-t-sm);
  line-height: 1.5;
}

.updates-prepare__release {
  display: flex;
  align-items: flex-end;
  flex-wrap: wrap;
  gap: 12px;
}

.updates-prepare__release :deep(.u-field) {
  flex: 0 1 320px;
}

.updates-prepare__row {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

.updates-prepare__notes {
  margin: 0;
  max-height: 384px;
  overflow: auto;
  font-size: var(--u-t-sm);
  white-space: pre-wrap;
  overflow-wrap: anywhere;
}

.updates-prepare__baseline {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.updates-prepare__files {
  max-height: 256px;
  margin: 0;
  padding: 10px 14px 10px 30px;
  overflow: auto;
  border: 1px solid var(--u-line);
  border-radius: var(--u-r-control);
  font-size: var(--u-t-xs);
  overflow-wrap: anywhere;
}

.updates-prepare__parts {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 8px 20px;
}

.updates-prepare__label {
  font-size: var(--u-t-sm);
  font-weight: 550;
}

.updates-prepare__check {
  display: flex;
  align-items: center;
  gap: 10px;
  font-size: var(--u-t-sm);
}
</style>
