<template>
  <Dialog class="u-dialog-xl" v-model:visible="visible" modal :header="t('admin.rcon_templates_title')">
    <div class="templates">
      <div class="templates__form">
        <UField :label="t('admin.rcon_preset')" :hint="templates.presetNote.value" v-slot="{ id }">
          <div class="templates__preset">
            <Select
              v-model="templates.preset.value"
              :inputId="id"
              :options="RCON_PRESETS"
              optionLabel="name"
              optionValue="id"
              appendTo="body"
              :placeholder="t('admin.rcon_choose_preset')"
            />
            <Button :label="t('admin.rcon_fill')" icon="pi pi-bolt" severity="secondary" @click="templates.applyPreset()" />
          </div>
        </UField>

        <section v-for="section in RCON_TEMPLATE_SECTIONS" :key="section.title" class="templates__section">
          <h4 class="templates__title">{{ t(section.title) }}</h4>
          <UField v-for="field in section.fields" :key="field.key" :label="t(field.label)" v-slot="{ id }">
            <InputText
              :id="id"
              v-model="templates.templates.value[field.key]"
              class="u-mono"
              :placeholder="t('admin.rcon_command_placeholder')"
              @focus="templates.activeField.value = field.key"
            />
            <Transition name="u-fade">
              <span v-if="templates.templates.value[field.key]" class="templates__preview u-mono"
                >→ {{ templates.preview(templates.templates.value[field.key]) }}</span
              >
            </Transition>
          </UField>
        </section>
      </div>

      <UPanel :title="t('admin.rcon_placeholders')" class="templates__side">
        <div class="templates__placeholders">
          <p class="templates__hint">{{ t('admin.rcon_placeholders_hint') }}</p>
          <div v-for="group in placeholderGroups" :key="group.title" class="templates__group">
            <h5 class="templates__group-title">{{ t(group.title) }}</h5>
            <div class="templates__chips">
              <button
                v-for="item in group.items"
                :key="item.token"
                type="button"
                class="templates__chip u-mono"
                v-tooltip.top="`${t(item.description)} (${item.example})`"
                @click="templates.insert(item.token)"
              >
                {{ item.token }}
              </button>
            </div>
          </div>
          <UCallout tone="info">{{
            t('admin.rcon_duration_hint', { duration: sampleDuration, seconds: RCON_SAMPLE.period.seconds })
          }}</UCallout>
        </div>
      </UPanel>
    </div>

    <template #footer>
      <Button :disabled="templates.saving.value" :label="t('common.cancel')" severity="secondary" text @click="visible = false" />
      <Button
        :loading="templates.saving.value"
        :disabled="templates.loading.value"
        :label="t('common.save')"
        icon="pi pi-check"
        @click="save"
      />
    </template>
  </Dialog>
</template>

<script setup lang="ts">
import { RCON_PLACEHOLDERS, RCON_PRESETS, secondsToDuration } from 'unicore-common/issuance'
import { RCON_SAMPLE, RCON_TEMPLATE_SECTIONS } from '~/constants/servers'

const visible = defineModel<boolean>('visible', { default: false })

const { t } = useI18n()
const templates = useRconTemplates()

const sampleDuration = secondsToDuration(RCON_SAMPLE.period.seconds)

const placeholderGroups = RCON_PLACEHOLDERS.reduce<{ title: string; items: typeof RCON_PLACEHOLDERS }[]>((groups, item) => {
  const group = groups.find((entry) => entry.title === item.group)
  if (group) group.items.push(item)
  else groups.push({ title: item.group, items: [item] })
  return groups
}, [])

async function save() {
  if (await templates.save()) visible.value = false
}

watch(visible, (open) => {
  if (open) templates.load()
})
</script>

<style scoped>
.templates {
  display: grid;
  grid-template-columns: minmax(0, 1.4fr) minmax(0, 1fr);
  gap: 20px;
  align-items: start;
}

.templates__form {
  display: flex;
  flex-direction: column;
  gap: 20px;
  min-width: 0;
}

.templates__preset {
  display: flex;
  gap: 8px;
}

.templates__preset :deep(.p-select) {
  flex: 1;
  min-width: 0;
}

.templates__section {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.templates__title,
.templates__group-title {
  margin: 0;
  font-size: var(--u-t-md);
  font-weight: 600;
  color: var(--u-ink);
}

.templates__preview {
  font-size: var(--u-t-xs);
  color: var(--u-accent-text);
  word-break: break-all;
}

.templates__placeholders {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.templates__hint {
  margin: 0;
  font-size: var(--u-t-sm);
  line-height: 1.5;
  color: var(--u-ink-2);
}

.templates__group {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.templates__group-title {
  font-size: var(--u-t-sm);
}

.templates__chips {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
}

.templates__chip {
  padding: 4px 8px;
  border: 1px solid var(--u-line);
  border-radius: var(--u-r-control);
  background: var(--u-panel-sunken);
  color: var(--u-ink);
  font-size: var(--u-t-xs);
  cursor: pointer;
  transition:
    background var(--u-dur) var(--u-ease),
    border-color var(--u-dur) var(--u-ease);
}

.templates__chip:hover {
  background: var(--u-panel-hover);
  border-color: var(--u-line-strong);
}

@media (max-width: 900px) {
  .templates {
    grid-template-columns: minmax(0, 1fr);
  }
}
</style>
