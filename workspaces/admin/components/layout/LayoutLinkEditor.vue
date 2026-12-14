<template>
  <UCollapse :title="title" :defaultOpen="editor.openLinks.value.has(link.id)">
    <div class="layout-link">
      <UField :label="t('admin.layout_link_label')" :hint="link.labelKey ? t('admin.layout_link_standard') : undefined" v-slot="{ id }">
        <InputText
          :id="id"
          :modelValue="label"
          :disabled="locked || Boolean(link.labelKey)"
          @update:modelValue="editor.setLinkLabel(link, $event ?? '')"
        />
      </UField>
      <UField :label="t('admin.layout_link_url')" :hint="link.configLink ? t('admin.layout_link_config_hint') : undefined" v-slot="{ id }">
        <InputText
          :id="id"
          :modelValue="link.configLink ? t('admin.layout_link_from_config') : link.to || link.href"
          :disabled="locked || Boolean(link.configLink)"
          @update:modelValue="editor.setLinkUrl(link, $event ?? '')"
        />
      </UField>
      <div class="layout-link__foot">
        <IconPicker :modelValue="link.icon" compact :disabled="locked" @update:modelValue="editor.setLinkIcon(link, $event)" />
        <Button
          icon="pi pi-trash"
          text
          severity="danger"
          size="small"
          :aria-label="t('admin.delete')"
          v-tooltip.top="t('admin.delete')"
          :disabled="locked"
          @click="emit('remove')"
        />
      </div>
    </div>
  </UCollapse>
</template>

<script setup lang="ts">
import { layoutText, type LayoutLink } from 'unicore-common/layout'
import type { useLayoutEditor } from '~/composables/useLayoutEditor'

const props = defineProps<{ editor: ReturnType<typeof useLayoutEditor>; link: LayoutLink }>()
const emit = defineEmits<{ remove: [] }>()

const { t } = useI18n()

const locked = computed(() => !props.editor.editable.value)
const label = computed(() =>
  props.link.labelKey ? props.editor.messages.value[props.link.labelKey] : props.link.label?.[props.editor.locale.value],
)
const title = computed(
  () =>
    (props.link.labelKey ? props.editor.messages.value[props.link.labelKey] : layoutText(props.link.label, props.editor.locale.value)) ||
    props.link.to ||
    props.link.href ||
    t('admin.layout_link_add'),
)
</script>

<style scoped>
.layout-link {
  display: flex;
  flex-direction: column;
  gap: 12px;
  padding-top: 4px;
}

.layout-link__foot {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
}
</style>
