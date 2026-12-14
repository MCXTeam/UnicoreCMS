<template>
  <VeeForm v-slot="{ meta }" as="div">
    <SectionedDialog v-model:visible="visible" v-model="section" :sections="sections" :header="t('admin.news_dialog')" size="md" closable>
      <template #before>
        <LocaleEditorBar
          v-model="translations.locale"
          :locales="translations.locales"
          :status="translations.status"
          :isDefault="translations.isDefault"
          @copy="translations.copyFromDefault()"
        />
      </template>

      <template #main>
        <UCallout v-if="!canPublish && !updating" tone="warn">{{ t('admin.news_publish_denied') }}</UCallout>
        <UFormField v-model="news.title" name="title" :label="t('admin.name')" rules="required" v-slot="{ id, value, update, blur }">
          <InputText :id="id" :modelValue="value" @update:modelValue="update" @blur="blur" />
        </UFormField>
        <UField :label="t('admin.short_description')" :hint="t('admin.short_description_hint')" v-slot="{ id }">
          <Textarea :id="id" v-model="news.short_description" autoResize rows="3" />
        </UField>
        <UField :hint="news.full_size ? t('admin.full_size_hint') : undefined">
          <div class="news-dialog__check">
            <Checkbox :modelValue="news.full_size" inputId="news-full-size" binary @update:modelValue="setFullSize" />
            <label for="news-full-size">{{ t('admin.news_full_size') }}</label>
          </div>
        </UField>
        <UField :hint="t('admin.news_hidden_hint')">
          <div class="news-dialog__check">
            <Checkbox v-model="news.hidden" inputId="news-hidden" binary />
            <label for="news-hidden">{{ t('admin.news_hidden') }}</label>
          </div>
        </UField>
      </template>

      <template #content>
        <ContentBodyField v-model="news.description" v-model:mode="mode" name="description" :label="t('admin.content')" rules="required" />
      </template>

      <template #media>
        <FileUpload
          :showUploadButton="false"
          name="file"
          accept="image/*"
          @select="pendingImage = $event.files[0] ?? null"
          @remove="pendingImage = null"
          @clear="pendingImage = null"
        >
          <template #empty>
            <p>{{ t('admin.choose_image') }}</p>
          </template>
        </FileUpload>
      </template>

      <template #publish>
        <UField :label="t('admin.publish_targets')" :hint="t('admin.publish_targets_hint')">
          <NewsTargetList v-model="selectedTargets" :targets="targets" scope="create" />
        </UField>
      </template>

      <template #extra>
        <ContentCodeFields v-model:css="news.custom_css" v-model:js="news.custom_js" cssHint="admin.custom_css_hint_news" />
      </template>

      <template #translation>
        <ContentTranslationFields :translations="translations" />
      </template>

      <template #footer>
        <Button :disabled="saving" :label="t('common.cancel')" severity="secondary" text @click="visible = false" />
        <Button :loading="saving" :disabled="!meta.valid" :label="t('common.save')" icon="pi pi-check" @click="save" />
      </template>
    </SectionedDialog>
  </VeeForm>
</template>

<script setup lang="ts">
import { Form as VeeForm } from 'vee-validate'
import { NEWS_PANEL_SCOPE } from 'unicore-common/news'
import { CONTENT_SECTIONS } from '~/constants/content'
import type { ContentMode, NewsDraft, NewsRow, PublishTarget } from '~/types/content'
import { blankNews, newsFormData, newsUpdatePayload } from '~/utils/content'
import { pickReturned } from '~/utils/entity'

const props = defineProps<{ targets: PublishTarget[] }>()
const emit = defineEmits<{ saved: [] }>()
const visible = defineModel<boolean>('visible', { default: false })

const MULTIPART = { headers: { 'Content-Type': 'multipart/form-data' } }

const { t } = useI18n()
const { $api } = useNuxtApp()
const notify = useNotify()
const translations = useContentTranslations('news')
const { saving, run } = useSaveAction()
const { canPublish, canCode } = useAccess({ canPublish: 'panel.news.publish', canCode: 'panel.news.code' })

const news = ref<NewsDraft>(blankNews())
const section = ref('main')
const mode = ref<ContentMode>('visual')
const selectedTargets = ref<number[]>([])
const pendingImage = ref<File | null>(null)

const updating = computed(() => news.value.id !== null)
const setFullSize = useFullSizeContent(news, 'description', mode)

const sections = computed(() => {
  const original = translations.isDefault
  return [
    { ...CONTENT_SECTIONS.main, hidden: !original },
    { ...CONTENT_SECTIONS.content, hidden: !original },
    { ...CONTENT_SECTIONS.media, hidden: !original || updating.value },
    { ...CONTENT_SECTIONS.publish, hidden: !original || updating.value || !props.targets.length },
    { ...CONTENT_SECTIONS.extra, hidden: !original || !canCode.value },
    { ...CONTENT_SECTIONS.translation, hidden: original },
  ]
})

async function open(row: NewsRow | null = null) {
  try {
    const loaded = row ? (await $api.get(`/news/${row.id}`, { params: { scope: NEWS_PANEL_SCOPE } })).data : null
    news.value = loaded ? pickReturned(blankNews(), loaded) : blankNews()
    translations.attach(news.value)
    await translations.load(row ? row.id : null)
  } catch (error) {
    notify.error(error)
    return
  }
  selectedTargets.value = props.targets.map((target) => target.id)
  pendingImage.value = null
  mode.value = 'visual'
  section.value = 'main'
  visible.value = true
}

async function persist(): Promise<number> {
  if (news.value.id !== null) {
    await $api.patch(`/news/${news.value.id}`, newsUpdatePayload(news.value))
    return news.value.id
  }
  return (await $api.post('/news', newsFormData(news.value, selectedTargets.value, pendingImage.value), MULTIPART)).data.id
}

async function save() {
  const creating = !updating.value
  const done = await run(async () => translations.save(await persist()), {
    success: creating ? 'admin.news_created' : 'admin.news_updated',
    failure: 'admin.invalid_data',
  })
  if (!done) return
  visible.value = false
  emit('saved')
}

defineExpose({ open })
</script>

<style scoped>
.news-dialog__check {
  display: flex;
  align-items: center;
  gap: 10px;
}
</style>
