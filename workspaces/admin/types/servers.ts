export interface ServerMod {
  id: number
  name: string
  icon?: string | null
}

export interface ModRow extends ServerMod {
  link: string | null
  description: string | null
  important?: boolean
}

export interface ModForm {
  id: number | null
  name: string | null
  link: string | null
  description: string | null
}

export interface ServerSpecRow {
  title: string | null
  description: string | null
}

export interface ServerInstanceRow {
  id?: string
  name: string | null
  host: string | null
  port: number | null
}

export interface ServerRcon {
  host: string | null
  port: number | null
  password: string | null
}

export interface ServerForm {
  id: string | null
  name: string | null
  version: string | null
  slogan: string | null
  description: string | null
  content: string | null
  image: string | null
  icon: string | null
  table: ServerSpecRow[]
  instances: ServerInstanceRow[]
  query: { host: string | null; port: number | null }
  delivery_mode: number
  wipe: boolean
  rcon: ServerRcon
  mods: ServerMod[]
}

export interface ServerRow {
  id: string
  name: string
  version: string | null
  icon: string | null
  image: string | null
  wipe: boolean
  delivery_mode: number
  important?: boolean
}

export interface ServerGalleryImage {
  id: number
  file: string
}

export interface RconQueueItem {
  id: number
  label: string | null
  command: string
  status: number
  error: string | null
  attempts: number
  created: string
}

export interface RconTestState {
  loading: boolean
  ok: boolean | null
  message: string | null
}

export type ServerMediaKind = 'icon' | 'image'

export interface RconTemplateField {
  key: string
  label: string
}

export interface RconTemplateSection {
  title: string
  fields: RconTemplateField[]
}

export interface ServerOnlineEntry {
  online: boolean
  players: number | null
  maxplayers: number | null
  record: number
  record_today: number
  server: { id: string; name: string; version?: string; icon?: string | null }
}
