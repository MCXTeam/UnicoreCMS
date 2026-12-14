<template>
  <VeeForm v-slot="{ meta }" as="div">
    <UAccessScope entity="server" :creating="!updateMode">
      <SectionedDialog
        v-model:visible="visible"
        v-model="section"
        :sections="sections"
        :header="t('admin.server_dialog')"
        size="md"
        closable
      >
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
          <div class="server-dialog__pair">
            <UFormField
              v-model="server.id"
              name="id"
              label="ID"
              required
              :hint="t('admin.server_id_hint')"
              :rules="{ required: true, regex: SERVER_ID_PATTERN }"
              :disabled="updateMode"
              v-slot="{ id, value, update, blur, disabled }"
            >
              <InputText
                :id="id"
                class="u-mono"
                :modelValue="value"
                :disabled="disabled"
                autocomplete="off"
                @update:modelValue="update"
                @blur="blur"
              />
            </UFormField>
            <UFormField v-model="server.name" name="name" :label="t('admin.name')" rules="required" v-slot="{ id, value, update, blur }">
              <InputText :id="id" :modelValue="value" @update:modelValue="update" @blur="blur" />
            </UFormField>
            <UFormField
              v-model="server.version"
              name="version"
              :label="t('admin.version')"
              rules="required"
              v-slot="{ id, value, update, blur }"
            >
              <InputText :id="id" :modelValue="value" @update:modelValue="update" @blur="blur" />
            </UFormField>
            <UField :label="t('admin.slogan')" v-slot="{ id }">
              <InputText :id="id" v-model="server.slogan" />
            </UField>
          </div>
          <div class="server-dialog__check">
            <Checkbox v-model="server.wipe" inputId="server-wipe" binary />
            <label for="server-wipe">{{ t('admin.server_wipe') }}</label>
            <i
              v-tooltip.right="t('admin.server_wipe_hint')"
              class="pi pi-question-circle"
              role="img"
              tabindex="0"
              :aria-label="t('admin.server_wipe_hint')"
            />
          </div>
          <UField :label="t('admin.menu_mods')" v-slot="{ id }">
            <AutoComplete
              v-model="server.mods"
              :inputId="id"
              multiple
              :suggestions="modSuggestions"
              optionLabel="name"
              appendTo="body"
              :placeholder="t('admin.choose_mods')"
              @complete="searchMods"
            >
              <template #option="{ option }">
                <span class="server-dialog__mod">
                  <IconAvatar :path="option.icon" shape="square" />
                  <span>{{ option.name }}</span>
                  <span class="u-muted u-num">#{{ option.id }}</span>
                </span>
              </template>
            </AutoComplete>
          </UField>
        </template>

        <template #content>
          <UField :label="t('admin.description')">
            <RichEditor v-model="server.content" height="220px" />
          </UField>
          <UField :label="t('admin.meta_description')" v-slot="{ id }">
            <Textarea :id="id" v-model="server.description" autoResize rows="2" />
          </UField>
        </template>

        <template #table>
          <div class="server-dialog__block">
            <div>
              <h4 class="server-dialog__subhead">{{ t('admin.server_table') }}</h4>
            </div>
            <ServersRowsEditor
              v-model="server.table"
              reorderable
              :columns="specColumns"
              :blank="blankSpec"
              :addLabel="t('admin.server_table_add')"
              :removeLabel="t('admin.servers_row_remove')"
              :moveUpLabel="t('admin.servers_row_up')"
              :moveDownLabel="t('admin.servers_row_down')"
              :emptyLabel="t('admin.servers_rows_empty')"
            />
          </div>
        </template>

        <template #query>
          <div class="server-dialog__pair">
            <UFormField
              v-model="server.query.host"
              name="query_host"
              :label="t('admin.query_host')"
              rules="required"
              v-slot="{ id, value, update, blur }"
            >
              <InputText :id="id" class="u-mono" :modelValue="value" autocomplete="off" @update:modelValue="update" @blur="blur" />
            </UFormField>
            <UFormField
              v-model="server.query.port"
              name="query_port"
              :label="t('admin.query_port')"
              rules="required|min_value:0|max_value:65535"
              v-slot="{ id, value, update, blur }"
            >
              <InputNumber
                :inputId="id"
                inputClass="u-mono"
                :modelValue="value"
                :useGrouping="false"
                @update:modelValue="update"
                @input="update($event.value)"
                @blur="blur"
              />
            </UFormField>
          </div>
          <div class="server-dialog__block">
            <div>
              <h4 class="server-dialog__subhead">{{ t('admin.instances_label') }}</h4>
              <p class="server-dialog__text">{{ t('admin.instances_hint') }}</p>
            </div>
            <ServersRowsEditor
              v-model="server.instances"
              :columns="instanceColumns"
              :blank="blankInstance"
              :addLabel="t('admin.instances_add')"
              :removeLabel="t('admin.servers_row_remove')"
              :emptyLabel="t('admin.servers_rows_empty')"
            />
          </div>
        </template>

        <template #issuance>
          <UField :label="t('admin.issuance_label')" :hint="t('admin.issuance_hint')" v-slot="{ id }">
            <Select
              v-model="server.delivery_mode"
              :inputId="id"
              :options="deliveryModes"
              optionLabel="label"
              optionValue="value"
              appendTo="body"
              @update:modelValue="rconTest.invalidate()"
            />
          </UField>
          <Transition name="u-rise">
            <div v-if="server.delivery_mode === DELIVERY_RCON" class="server-dialog__rcon">
              <div class="server-dialog__pair">
                <UField :label="t('admin.rcon_host')" field="rcon" v-slot="{ id, disabled }">
                  <InputText
                    :id="id"
                    v-model="server.rcon.host"
                    class="u-mono"
                    :disabled="disabled"
                    placeholder="127.0.0.1"
                    @update:modelValue="rconTest.invalidate()"
                  />
                </UField>
                <UField :label="t('admin.rcon_port')" field="rcon" v-slot="{ id, disabled }">
                  <InputNumber
                    v-model="server.rcon.port"
                    :inputId="id"
                    inputClass="u-mono"
                    :disabled="disabled"
                    :useGrouping="false"
                    placeholder="25575"
                    @update:modelValue="rconTest.invalidate()"
                  />
                </UField>
              </div>
              <UField :label="t('admin.rcon_password')" field="rcon" v-slot="{ id, disabled }">
                <Password
                  v-model="server.rcon.password"
                  fluid
                  :inputId="id"
                  :disabled="disabled"
                  :feedback="false"
                  toggleMask
                  :placeholder="t('admin.rcon_password_placeholder')"
                  @update:modelValue="rconTest.invalidate()"
                />
              </UField>
              <div class="server-dialog__test">
                <Button
                  :label="t('admin.rcon_test')"
                  icon="pi pi-bolt"
                  severity="secondary"
                  :loading="rconTest.state.value.loading"
                  @click="rconTest.run()"
                />
                <Transition name="u-fade">
                  <UPill
                    v-if="rconTest.state.value.ok !== null"
                    :tone="rconTest.state.value.ok ? 'done' : 'error'"
                    :icon="rconTest.state.value.ok ? 'pi pi-check' : 'pi pi-times'"
                    :label="rconTest.state.value.message ?? ''"
                  />
                </Transition>
                <Button
                  v-if="updateMode && canQueue"
                  class="server-dialog__queue"
                  :label="t('admin.rcon_queue_button')"
                  icon="pi pi-list"
                  text
                  size="small"
                  @click="emit('queue', server.id as string)"
                />
              </div>
            </div>
          </Transition>
        </template>

        <template #translation>
          <ContentTranslationFields :translations="translations" />
        </template>

        <template #footer>
          <Button :disabled="saving" :label="t('common.cancel')" severity="secondary" text @click="visible = false" />
          <Button :loading="saving" :disabled="!meta.valid" :label="t('common.save')" icon="pi pi-check" @click="save" />
        </template>
      </SectionedDialog>
    </UAccessScope>
  </VeeForm>
</template>

<script setup lang="ts">
import { Form as VeeForm } from 'vee-validate'
import {
  blankInstance,
  blankServer,
  blankSpec,
  DELIVERY_MODES,
  DELIVERY_RCON,
  SERVER_ID_PATTERN,
  SERVER_SECTIONS,
} from '~/constants/servers'
import type { ServerForm, ServerMod, ServerRow } from '~/types/servers'
import type { RowsEditorColumn } from '~/components/servers/ServersRowsEditor.vue'

const emit = defineEmits<{ saved: []; queue: [serverId: string] }>()

const { t } = useI18n()
const { $api } = useNuxtApp()
const notify = useNotify()
const { canOn } = usePermissions()
const translations = useContentTranslations('server')
const rconTest = useRconTest(() => server.value.id)

const visible = ref(false)
const section = ref('main')
const updateMode = ref(false)
const saving = ref(false)
const server = ref<ServerForm>(blankServer())
const modSuggestions = ref<ServerMod[]>([])

const sections = computed(() => SERVER_SECTIONS.map((item) => ({ ...item, hidden: item.original !== translations.isDefault })))
const deliveryModes = computed(() => DELIVERY_MODES.map((mode) => ({ ...mode, label: t(mode.label) })))
const canQueue = computed(() => canOn('panel.servers.rcon', server.value.id))

const specColumns = computed<RowsEditorColumn[]>(() => [
  { key: 'title', header: t('admin.heading'), weight: 2 },
  { key: 'description', header: t('admin.description'), weight: 3 },
])

const instanceColumns = computed<RowsEditorColumn[]>(() => [
  { key: 'name', header: t('admin.name'), weight: 2, placeholder: 'HiTech 1' },
  { key: 'host', header: t('admin.host'), weight: 2, type: 'mono', placeholder: '127.0.0.1' },
  { key: 'port', header: t('admin.port'), type: 'number', placeholder: '25565' },
])

async function searchMods(event: { query: string }) {
  try {
    modSuggestions.value = (await $api.get('/servers/mods', { params: { search: event.query } })).data.data
  } catch (error) {
    notify.error(error)
  }
}

async function open(row: ServerRow | null = null) {
  try {
    const raw = row ? (await $api.get(`/servers/${row.id}/admin`)).data : null
    server.value = raw ? serverFormFrom(raw) : blankServer()
    updateMode.value = Boolean(row)
    section.value = 'main'
    rconTest.reset()
    translations.attach(server.value)
    await translations.load(row ? row.id : null)
    visible.value = true
  } catch (error) {
    notify.error(error)
  }
}

async function save() {
  const id = server.value.id
  if (!id) return
  if (hasIncompleteInstances(server.value.instances)) {
    section.value = 'query'
    notify.error(null, 'admin.instances_incomplete')
    return
  }

  const creating = !updateMode.value
  saving.value = true

  try {
    const payload = serverPayload(server.value, creating)
    if (creating) await $api.post('/servers', payload)
    else await $api.patch(`/servers/${id}`, payload)
    await translations.save(id)
    notify.success(t(creating ? 'admin.server_created' : 'admin.server_updated'))
    visible.value = false
    emit('saved')
  } catch (error) {
    notify.error(error, serverSaveFailureKey(error, creating))
  } finally {
    saving.value = false
  }
}

defineExpose({ open })
</script>

<style scoped>
.server-dialog__pair {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 16px;
}

.server-dialog__check {
  display: flex;
  align-items: center;
  gap: 10px;
}

.server-dialog__check .pi {
  color: var(--u-ink-3);
  border-radius: 4px;
}

.server-dialog__mod {
  display: flex;
  align-items: center;
  gap: 10px;
}

.server-dialog__block {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.server-dialog__subhead {
  margin: 0;
  font-size: var(--u-t-md);
  font-weight: 600;
  color: var(--u-ink);
}

.server-dialog__text {
  margin: 4px 0 0;
  font-size: var(--u-t-sm);
  line-height: 1.5;
  color: var(--u-ink-2);
}

.server-dialog__rcon {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.server-dialog__test {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 12px;
}

.server-dialog__queue {
  margin-left: auto;
}

@media (max-width: 560px) {
  .server-dialog__pair {
    grid-template-columns: minmax(0, 1fr);
  }
}
</style>
