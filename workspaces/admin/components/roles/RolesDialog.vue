<template>
  <VeeForm v-slot="{ meta }" as="div">
    <SectionedDialog v-model:visible="visible" v-model="section" :sections="SECTIONS" :header="t('admin.role_dialog')" size="md" closable>
      <template #main>
        <UFormField
          v-model="role.id"
          name="id"
          label="ID"
          required
          :rules="{ required: true, regex: ROLE_ID_PATTERN }"
          :hint="t('admin.role_id_hint')"
          v-slot="{ id, value, update, blur }"
        >
          <InputText :id="id" :modelValue="value" :disabled="updating" autocomplete="off" @update:modelValue="update" @blur="blur" />
        </UFormField>
        <UFormField
          v-model="role.name"
          name="name"
          :label="t('admin.name')"
          rules="required|alpha_dash"
          v-slot="{ id, value, update, blur }"
        >
          <InputText :id="id" :modelValue="value" autocomplete="off" @update:modelValue="update" @blur="blur" />
        </UFormField>
        <div class="roles-dialog__pair">
          <UFormField
            v-model="role.priority"
            name="priority"
            :label="t('admin.priority')"
            rules="required"
            v-slot="{ id, value, update, blur }"
          >
            <InputNumber :inputId="id" :modelValue="value" @update:modelValue="update" @input="update($event.value)" @blur="blur" />
          </UFormField>
          <UFormField
            v-model="role.referal_percent"
            name="referal_percent"
            :label="t('admin.referal_percent')"
            rules="min_value:0|max_value:100"
            v-slot="{ id, value, update, blur, invalid }"
          >
            <InputNumber
              suffix=" %"
              :inputId="id"
              :useGrouping="false"
              :modelValue="value"
              :invalid="invalid"
              @update:modelValue="update"
              @input="update($event.value)"
              @blur="blur"
            />
          </UFormField>
        </div>
        <p class="roles-dialog__note u-muted">{{ t('admin.referal_percent_hint') }}</p>
        <UField :hint="t('admin.staff_role_hint')" v-slot="{ id }">
          <div class="roles-dialog__check">
            <Checkbox v-model="role.staff" :inputId="id" binary />
            <label :for="id">{{ t('admin.staff') }}</label>
          </div>
        </UField>
      </template>

      <template #appearance>
        <UField :label="t('admin.role_preview')">
          <div class="roles-dialog__preview">
            <span :style="roleNameStyle(role)">{{ t('admin.role_preview_username') }}</span>
            <Transition name="u-fade">
              <RolesBadge v-if="role.badge" :role="role" />
            </Transition>
          </div>
        </UField>
        <UField :label="t('admin.role_color')" :hint="t('admin.role_color_hint')" v-slot="{ id, disabled }">
          <UColorInput v-model="role.color" :inputId="id" :placeholder="t('admin.role_color_empty')" :disabled="disabled" />
        </UField>
        <UField :hint="t('admin.role_badge_hint')" v-slot="{ id }">
          <div class="roles-dialog__check">
            <Checkbox v-model="role.badge" :inputId="id" binary />
            <label :for="id">{{ t('admin.role_badge') }}</label>
          </div>
        </UField>
        <Transition name="u-rise">
          <div v-if="role.badge" class="roles-dialog__badge">
            <div class="roles-dialog__pair">
              <UField :label="t('admin.role_badge_color')" v-slot="{ id, disabled }">
                <UColorInput v-model="role.badge_color" :inputId="id" :placeholder="ROLE_BADGE_DEFAULT_COLOR" :disabled="disabled" />
              </UField>
              <UField :label="t('admin.role_badge_background')" v-slot="{ id, disabled }">
                <UColorInput
                  v-model="role.badge_background"
                  :inputId="id"
                  :placeholder="ROLE_BADGE_DEFAULT_BACKGROUND"
                  :disabled="disabled"
                />
              </UField>
            </div>
            <UField :label="t('admin.role_badge_effect')" :hint="t('admin.role_badge_effect_hint')" v-slot="{ id }">
              <Select
                v-model="role.badge_effect"
                :inputId="id"
                :options="effects"
                optionLabel="label"
                optionValue="value"
                appendTo="body"
              />
            </UField>
            <Transition name="u-rise">
              <UField
                v-if="gradient"
                :label="t('admin.role_badge_background_end')"
                :hint="t('admin.role_badge_background_end_hint')"
                v-slot="{ id, disabled }"
              >
                <UColorInput
                  v-model="role.badge_background_end"
                  :inputId="id"
                  :placeholder="ROLE_BADGE_DEFAULT_BACKGROUND"
                  :disabled="disabled"
                />
              </UField>
            </Transition>
            <UField
              :label="t('admin.role_badge_image')"
              :hint="updating ? t('admin.role_badge_image_hint') : t('admin.role_badge_image_later')"
            >
              <div v-if="updating" class="roles-dialog__image">
                <Image v-if="role.badge_image" width="96" :src="`${apiUrl}/${role.badge_image}`" preview />
                <Button
                  type="button"
                  :label="t('admin.upload')"
                  icon="pi pi-upload"
                  severity="secondary"
                  :loading="uploading"
                  @click="picker?.choose()"
                />
                <Button
                  v-if="role.badge_image"
                  type="button"
                  :label="t('admin.delete')"
                  icon="pi pi-trash"
                  severity="secondary"
                  text
                  :disabled="uploading"
                  @click="removeImage"
                />
                <FileUpload
                  ref="picker"
                  :pt="{ root: { class: 'hidden' } }"
                  mode="basic"
                  name="file"
                  accept="image/*"
                  auto
                  customUpload
                  @uploader="uploadImage"
                />
              </div>
            </UField>
          </div>
        </Transition>
      </template>

      <template #permissions>
        <UFormField v-model="role.perms" name="perms" rules="required" v-slot="{ value, update }">
          <PermissionsPicker
            :modelValue="value"
            :label="t('admin.permissions')"
            :only="canGrantPanel ? undefined : 'player'"
            required
            @update:modelValue="update"
          />
        </UFormField>
      </template>

      <template #footer>
        <Button :disabled="saving" :label="t('common.cancel')" severity="secondary" text @click="visible = false" />
        <Button :loading="saving" :disabled="!meta.valid" :label="t('common.save')" icon="pi pi-check" @click="save" />
      </template>
    </SectionedDialog>
  </VeeForm>
</template>

<script setup lang="ts">
import type { FileUploadUploaderEvent } from 'primevue/fileupload'
import { Form as VeeForm } from 'vee-validate'
import {
  ROLE_BADGE_DEFAULT_BACKGROUND,
  ROLE_BADGE_DEFAULT_COLOR,
  ROLE_BADGE_EFFECT_LABELS,
  ROLE_BADGE_EFFECTS,
  roleNameStyle,
} from 'unicore-common/roles'
import { usePermissions } from '~/composables/useAccess'
import type { RoleForm, RoleRow } from '~/types/roles'
import { blankRole, hasGradient, ROLE_ID_PATTERN, roleFormFrom } from '~/utils/role'

const SECTIONS = [
  { key: 'main', label: 'admin.section_main', icon: 'pi pi-info-circle' },
  { key: 'appearance', label: 'admin.role_appearance', icon: 'pi pi-palette' },
  { key: 'permissions', label: 'admin.permissions', icon: 'pi pi-key' },
]

const props = defineProps<{
  source: RoleRow | null
  saving: boolean
  create: (role: RoleForm) => Promise<boolean>
  update: (role: RoleForm) => Promise<boolean>
}>()
const emit = defineEmits<{ imageChanged: [] }>()
const visible = defineModel<boolean>('visible', { default: false })

const { t } = useI18n()
const { can } = usePermissions()
const apiUrl = useRuntimeConfig().public.apiBaseurl
const { loading: uploading, upload, remove } = useImageUpload()

const section = ref('main')
const role = ref<RoleForm>(blankRole())
const picker = ref<{ choose: () => void }>()

const updating = computed(() => Boolean(props.source))
const canGrantPanel = computed(() => can('panel.roles.grant.panel'))
const gradient = computed(() => hasGradient(role.value.badge_effect))
const effects = computed(() => ROLE_BADGE_EFFECTS.map((value) => ({ value, label: t(ROLE_BADGE_EFFECT_LABELS[value]) })))
const imageUrl = computed(() => `/admin/roles/${role.value.id}/badge`)

watch(visible, (open) => {
  if (!open) return

  section.value = 'main'
  role.value = props.source ? roleFormFrom(props.source) : blankRole()
})

watch(
  () => props.source?.badge_image,
  (image) => {
    if (visible.value) role.value.badge_image = image ?? null
  },
)

async function save() {
  const done = await (updating.value ? props.update(role.value) : props.create(role.value))

  if (done) visible.value = false
}

async function uploadImage(event: FileUploadUploaderEvent) {
  const [file] = ([] as File[]).concat(event.files)

  if (await upload(imageUrl.value, file)) emit('imageChanged')
}

async function removeImage() {
  if (await remove(imageUrl.value)) emit('imageChanged')
}
</script>

<style scoped>
.roles-dialog__pair {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 16px;
}

.roles-dialog__note {
  margin-top: -8px;
  font-size: var(--u-t-xs);
  line-height: 1.4;
}

.roles-dialog__check {
  display: flex;
  align-items: center;
  gap: 10px;
}

.roles-dialog__preview {
  display: flex;
  align-items: center;
  gap: 8px;
  min-height: 40px;
  padding: 0 12px;
  border: 1px solid var(--u-line);
  border-radius: var(--u-r-control);
  background: var(--u-panel-sunken);
  font-weight: 600;
}

.roles-dialog__badge {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.roles-dialog__image {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 8px;
}

@media (max-width: 640px) {
  .roles-dialog__pair {
    grid-template-columns: minmax(0, 1fr);
  }
}
</style>
