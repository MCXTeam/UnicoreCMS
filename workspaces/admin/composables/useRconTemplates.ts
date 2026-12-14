import { RCON_PRESETS, renderTemplate } from 'unicore-common/issuance'
import { RCON_FIELD_MAP } from '~/constants'
import { DEFAULT_RCON_FIELD, DEFAULT_RCON_PRESET, RCON_SAMPLE } from '~/constants/servers'

interface ConfigEntry {
  key: string
  value: string
}

const emptyTemplates = () => Object.fromEntries(Object.keys(RCON_FIELD_MAP).map((key) => [key, ''])) as Record<string, string>

export function useRconTemplates() {
  const { $api } = useNuxtApp()
  const { t } = useI18n()
  const notify = useNotify()
  const preset = ref(DEFAULT_RCON_PRESET)
  const templates = ref(emptyTemplates())
  const activeField = ref(DEFAULT_RCON_FIELD)
  const loading = ref(false)
  const saving = ref(false)

  const presetNote = computed(() => {
    const found = RCON_PRESETS.find((item) => item.id === preset.value)
    return found ? t(found.note) : ''
  })

  async function load() {
    loading.value = true

    try {
      const config = (await $api.get<ConfigEntry[]>('/config')).data
      const byKey = new Map(config.map((entry) => [entry.key, entry.value]))
      preset.value = byKey.get('rcon_preset') || DEFAULT_RCON_PRESET

      for (const [key, meta] of Object.entries(RCON_FIELD_MAP)) templates.value[key] = byKey.get(meta.cfg) || ''
    } catch (error) {
      notify.error(error)
    } finally {
      loading.value = false
    }
  }

  function applyPreset() {
    const found = RCON_PRESETS.find((item) => item.id === preset.value)

    if (!found) return

    const vanilla = RCON_PRESETS.find((item) => item.id === 'vanilla')

    for (const [key, meta] of Object.entries(RCON_FIELD_MAP)) {
      const value = found.ops[meta.op] || (meta.op === 'giveItem' ? vanilla?.ops.giveItem : null)
      templates.value[key] = value || ''
    }
  }

  function insert(token: string) {
    const current = templates.value[activeField.value] || ''
    templates.value[activeField.value] = current + (current && !current.endsWith(' ') ? ' ' : '') + token
  }

  const preview = (template: string) => renderTemplate(template, RCON_SAMPLE)

  async function save(): Promise<boolean> {
    saving.value = true

    try {
      await $api.patch('/config', { key: 'rcon_preset', value: preset.value, type: 1 })
      await Promise.all(
        Object.entries(RCON_FIELD_MAP).map(([key, meta]) =>
          $api.patch('/config', { key: meta.cfg, value: templates.value[key] || '', type: 1 }),
        ),
      )
      notify.success(t('admin.rcon_templates_saved'))
      return true
    } catch (error) {
      notify.error(error, 'admin.rcon_templates_failed')
      return false
    } finally {
      saving.value = false
    }
  }

  return { preset, templates, activeField, loading, saving, presetNote, load, applyPreset, insert, preview, save }
}
