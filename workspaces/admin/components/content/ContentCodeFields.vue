<template>
  <div class="content-code">
    <UField :label="t('admin.custom_css')" :hint="t(cssHint)" v-slot="{ id }">
      <Textarea :id="id" v-model="css" class="u-mono" rows="6" spellcheck="false" placeholder=".my-block { color: red }" />
    </UField>
    <UField :label="t('admin.custom_js')" v-slot="{ id }">
      <Textarea :id="id" v-model="js" class="u-mono" rows="6" spellcheck="false" placeholder="console.log('hello')" />
    </UField>
    <UCallout tone="warn">{{ t('admin.custom_js_hint') }}</UCallout>
  </div>
</template>

<script setup lang="ts">
defineProps<{ cssHint: string }>()

const css = defineModel<string | null>('css', { default: null })
const js = defineModel<string | null>('js', { default: null })

const { t } = useI18n()
</script>

<style scoped>
.content-code {
  display: flex;
  flex-direction: column;
  gap: 18px;
}
</style>
