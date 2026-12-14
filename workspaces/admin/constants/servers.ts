import type {
  ModForm,
  RconTemplateSection,
  RconTestState,
  ServerForm,
  ServerInstanceRow,
  ServerMediaKind,
  ServerSpecRow,
} from '~/types/servers'

export const DELIVERY_PLUGIN = 0

export const DELIVERY_RCON = 1

export const DELIVERY_MODES = [
  { value: DELIVERY_PLUGIN, label: 'admin.issuance_plugin', badge: 'UnicoreConnect' },
  { value: DELIVERY_RCON, label: 'admin.issuance_rcon', badge: 'RCON' },
]

export const SERVER_ID_PATTERN = /^[a-z1-9]+$/

export const SERVER_SECTIONS = [
  { key: 'main', label: 'admin.section_main', icon: 'pi pi-info-circle', original: true },
  { key: 'content', label: 'admin.section_content', icon: 'pi pi-align-left', original: true },
  { key: 'table', label: 'admin.section_table', icon: 'pi pi-list', original: true },
  { key: 'query', label: 'admin.section_query', icon: 'pi pi-wifi', original: true },
  { key: 'issuance', label: 'admin.section_issuance', icon: 'pi pi-send', original: true },
  { key: 'translation', label: 'admin.section_translation', icon: 'pi pi-language', original: false },
]

export const MOD_SECTIONS = [
  { key: 'main', label: 'admin.section_main', icon: 'pi pi-info-circle', original: true },
  { key: 'translation', label: 'admin.section_translation', icon: 'pi pi-language', original: false },
]

export const SERVER_MEDIA: Record<ServerMediaKind, { uploaded: string; removed: string }> = {
  icon: { uploaded: 'admin.icon_updated', removed: 'admin.icon_deleted' },
  image: { uploaded: 'admin.image_updated', removed: 'admin.image_deleted' },
}

export const blankServer = (): ServerForm => ({
  id: null,
  name: null,
  version: null,
  slogan: null,
  description: null,
  content: null,
  image: null,
  icon: null,
  table: [],
  instances: [],
  query: { host: null, port: null },
  delivery_mode: DELIVERY_PLUGIN,
  wipe: false,
  rcon: { host: null, port: null, password: null },
  mods: [],
})

export const blankSpec = (): ServerSpecRow => ({ title: null, description: null })

export const blankInstance = (): ServerInstanceRow => ({ name: null, host: null, port: null })

export const blankMod = (): ModForm => ({ id: null, name: null, link: null, description: null })

export const blankRconTest = (): RconTestState => ({ loading: false, ok: null, message: null })

export const DEFAULT_RCON_PRESET = 'luckperms'

export const DEFAULT_RCON_FIELD = 'group_add'

export const RCON_TEMPLATE_SECTIONS: RconTemplateSection[] = [
  { title: 'admin.rcon_section_items', fields: [{ key: 'give_item', label: 'admin.rcon_give_item' }] },
  {
    title: 'admin.rcon_section_groups',
    fields: [
      { key: 'group_add', label: 'admin.rcon_group_add' },
      { key: 'group_add_temp', label: 'admin.rcon_group_add_temp' },
      { key: 'group_remove', label: 'admin.rcon_group_remove' },
    ],
  },
  {
    title: 'admin.rcon_section_perms',
    fields: [
      { key: 'perm_set', label: 'admin.rcon_perm_set' },
      { key: 'perm_set_temp', label: 'admin.rcon_perm_set_temp' },
      { key: 'perm_unset', label: 'admin.rcon_perm_unset' },
    ],
  },
]

export const RCON_SAMPLE = {
  user: { username: 'Notch', uuid: '069a79f4-44e9-4726-a5be-fca90e38aaf5' },
  server: { id: 'hitech', name: 'HiTech', version: '1.12.2' },
  product: { id: 42, name: 'Diamond', item_id: 'minecraft:diamond', nbt: '', amount: 64, price: 99 },
  group: { ingame_id: 'vip' },
  permission: { node: 'essentials.fly' },
  period: { seconds: 2592000 },
}
