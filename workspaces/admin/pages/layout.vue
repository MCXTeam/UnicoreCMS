<template>
  <div class="layout">
    <UPageHeader :title="t('admin.layout_title')">
      <template #actions>
        <UCan perm="panel.layout.update">
          <Button
            :label="t('common.save')"
            icon="pi pi-check"
            :loading="editor.saving.value"
            :disabled="!editor.loaded.value"
            @click="editor.save()"
          />
        </UCan>
      </template>
    </UPageHeader>

    <UPanel :title="t('admin.layout_preview')">
      <template #actions>
        <Select
          v-if="editor.locales.value.length > 1"
          v-model="editor.locale.value"
          class="layout__locale"
          :options="editor.locales.value"
          optionLabel="name"
          optionValue="code"
          :aria-label="t('admin.language')"
          appendTo="body"
        />
      </template>
      <div class="layout__stack">
        <UToolbar class="layout__modes">
          <SelectButton
            v-model="editor.place.value"
            :options="places"
            optionLabel="name"
            optionValue="value"
            :allowEmpty="false"
            :aria-label="t('admin.layout_title')"
          />
          <SelectButton
            v-model="editor.current.value.mode"
            :options="modes"
            optionLabel="name"
            optionValue="value"
            :allowEmpty="false"
            :disabled="!editor.editable.value"
            :aria-label="t('admin.layout_mode')"
            @update:modelValue="editor.changeMode"
          />
          <Select
            class="layout__preset"
            :modelValue="editor.preset.value"
            :options="editor.presets.value"
            optionLabel="name"
            optionValue="id"
            :placeholder="t('admin.layout_presets')"
            :aria-label="t('admin.layout_presets')"
            :disabled="!editor.editable.value"
            appendTo="body"
            @update:modelValue="editor.choosePreset"
          />
        </UToolbar>
        <LayoutPreview
          :locale="editor.locale.value"
          :definition="editor.current.value"
          :place="editor.place.value"
          :active="editor.selected.value?.id"
          @pick="editor.pick"
        />
      </div>
    </UPanel>

    <div class="layout__split">
      <LayoutRows :editor="editor" />
      <div ref="blockPane" class="layout__block">
        <LayoutBlockEditor :editor="editor" />
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { LAYOUT_MODES, LAYOUT_PLACES } from 'unicore-common/layout'
import { LAYOUT_NARROW_QUERY } from '~/constants/content'

const { t } = useI18n()
const editor = useLayoutEditor()

useHead({ title: computed(() => t('admin.menu_layout')) })

const blockPane = ref<HTMLElement>()

const places = computed(() => LAYOUT_PLACES.map((value) => ({ value, name: t(`admin.layout_${value}`) })))
const modes = computed(() => LAYOUT_MODES.map((value) => ({ value, name: t(`admin.layout_mode_${value}`) })))

watch(
  () => editor.selected.value?.id,
  async (id) => {
    if (!id || !window.matchMedia(LAYOUT_NARROW_QUERY).matches) return
    await nextTick()
    blockPane.value?.scrollIntoView({ block: 'start', behavior: 'smooth' })
  },
)

onMounted(editor.load)
</script>

<style scoped>
.layout {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.layout__stack {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.layout__modes {
  padding: 0 0 16px;
}

.layout__preset {
  width: 224px;
  margin-left: auto;
}

.layout__locale {
  width: 192px;
}

.layout__split {
  display: grid;
  grid-template-columns: minmax(0, 7fr) minmax(0, 5fr);
  gap: 20px;
  align-items: start;
}

.layout__block {
  position: sticky;
  top: 20px;
  scroll-margin-top: 20px;
}

@media (max-width: 991px) {
  .layout__split {
    grid-template-columns: minmax(0, 1fr);
  }

  .layout__block {
    position: static;
  }
}

@media (max-width: 760px) {
  .layout__preset,
  .layout__locale,
  .layout__modes :deep(.p-selectbutton) {
    width: 100%;
    margin-left: 0;
  }

  .layout__modes :deep(.p-togglebutton) {
    flex: 1;
  }
}
</style>
