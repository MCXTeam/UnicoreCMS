<template>
  <VeeForm v-slot="{ meta }" as="div">
    <Dialog class="u-dialog-lg" v-model:visible="visible" modal :header="t('admin.catalog_sources_title')" @show="load()">
      <div class="extensions-sources">
        <p class="extensions-sources__hint u-muted">{{ t('admin.catalog_sources_hint') }}</p>
        <div class="extensions-sources__table">
          <DataTable :value="rows" :loading="loading" dataKey="id">
            <template #empty>
              <UEmpty icon="pi pi-server" :title="t('common.no_results')" />
            </template>
            <Column :header="t('admin.name')">
              <template #body="{ data }">
                <ExtensionsIdentity :name="data.name" :meta="data.location" />
              </template>
            </Column>
            <Column :header="t('admin.catalog_source_type')">
              <template #body="{ data }">{{ t(`admin.catalog_source_type_${data.type}`) }}</template>
            </Column>
            <Column :header="t('admin.catalog_token')">
              <template #body="{ data }">
                <UPill v-if="data.hasToken" tone="info" :label="t('admin.catalog_token_set')" />
              </template>
            </Column>
            <Column :header="t('admin.status')">
              <template #body="{ data }">
                <UStatus :tone="data.enabled ? 'done' : 'off'" :label="t(data.enabled ? 'admin.enabled' : 'admin.disabled')" />
              </template>
            </Column>
            <Column headerStyle="width: 1%">
              <template #body="{ data }">
                <URowActions :actions="actionsFor(data)" :moreLabel="t('admin.more_actions')" />
              </template>
            </Column>
          </DataTable>
        </div>
        <div class="extensions-sources__form">
          <UFormField v-model="form.name" name="name" rules="required" :label="t('admin.name')" v-slot="{ id, value, update, blur }">
            <InputText :id="id" :modelValue="value" autocomplete="off" @update:modelValue="update" @blur="blur" />
          </UFormField>
          <UField :label="t('admin.catalog_source_type')" v-slot="{ id }">
            <Select
              v-model="form.type"
              :inputId="id"
              :options="typeOptions"
              optionLabel="label"
              optionValue="value"
              :disabled="form.builtin"
            />
          </UField>
          <UFormField
            v-model="form.location"
            name="location"
            rules="required"
            :label="t(isGithub ? 'admin.catalog_source_repo' : 'admin.catalog_source_url')"
            :hint="t(isGithub ? 'admin.catalog_source_repo_hint' : 'admin.catalog_source_url_hint')"
            :disabled="form.builtin"
            class="extensions-sources__wide"
            v-slot="{ id, value, update, blur, disabled }"
          >
            <InputText
              :id="id"
              :modelValue="value"
              :placeholder="isGithub ? 'owner/repo' : 'https://'"
              :disabled="disabled"
              autocomplete="off"
              @update:modelValue="update"
              @blur="blur"
            />
          </UFormField>
          <UField :label="t('admin.catalog_token')" :hint="t('admin.catalog_token_hint')" class="extensions-sources__wide" v-slot="{ id }">
            <Password
              v-model="form.token"
              :inputId="id"
              :feedback="false"
              toggleMask
              fluid
              :inputProps="{ autocomplete: 'off' }"
              :placeholder="form.hasToken ? t('admin.catalog_token_keep') : ''"
            />
          </UField>
          <UField class="extensions-sources__wide" v-slot="{ id }">
            <div class="extensions-sources__check">
              <Checkbox v-model="form.enabled" :inputId="id" binary />
              <label :for="id">{{ t('admin.enabled') }}</label>
            </div>
          </UField>
        </div>
      </div>
      <template #footer>
        <Button v-if="form.id" :label="t('admin.catalog_source_new')" icon="pi pi-plus" severity="secondary" text @click="reset()" />
        <Button :label="t('common.close')" severity="secondary" text @click="visible = false" />
        <Button
          :label="t(form.id ? 'common.save' : 'admin.catalog_source_add')"
          icon="pi pi-check"
          :loading="saving"
          :disabled="!meta.valid"
          @click="save()"
        />
      </template>
    </Dialog>
  </VeeForm>
</template>

<script setup lang="ts">
import { Form as VeeForm } from 'vee-validate'
import { EXTENSION_SOURCE_TYPES, type ExtensionKind } from 'unicore-common/extensions'
import type { RowAction } from '~/components/ui/RowActions.vue'
import type { ExtensionSource } from '~/types/extensions'

const props = defineProps<{ kind: ExtensionKind }>()
const emit = defineEmits<{ changed: [] }>()
const visible = defineModel<boolean>('visible', { default: false })

const { t } = useI18n()
const { rows, loading, saving, form, load, reset, edit, save, remove } = useExtensionSources(props.kind, () => emit('changed'))

const typeOptions = computed(() => EXTENSION_SOURCE_TYPES.map((type) => ({ value: type, label: t(`admin.catalog_source_type_${type}`) })))
const isGithub = computed(() => form.value.type === 'github')

function actionsFor(source: ExtensionSource): RowAction[] {
  return [
    { key: 'edit', inline: true, label: t('admin.edit'), icon: 'pi pi-pencil', command: () => edit(source) },
    { key: 'delete', label: t('admin.delete'), icon: 'pi pi-trash', danger: true, allowed: !source.builtin, command: () => remove(source) },
  ]
}
</script>

<style scoped>
.extensions-sources {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.extensions-sources__hint {
  font-size: var(--u-t-sm);
  line-height: 1.5;
}

.extensions-sources__table {
  border: 1px solid var(--u-line);
  border-radius: var(--u-r-control);
  overflow: hidden;
}

.extensions-sources__form {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 16px;
}

.extensions-sources__wide {
  grid-column: 1 / -1;
}

.extensions-sources__check {
  display: flex;
  align-items: center;
  gap: 10px;
}

@media (max-width: 640px) {
  .extensions-sources__form {
    grid-template-columns: minmax(0, 1fr);
  }
}
</style>
