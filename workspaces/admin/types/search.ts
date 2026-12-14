export interface PaletteItem {
  key: string
  label: string
  meta?: string
  icon?: string
  skin?: Record<string, unknown> | null
  to: string
}

export interface PaletteGroup {
  id: string
  title: string
  items: PaletteItem[]
}

export interface PaletteHit {
  id: string | number
  label: string
  meta?: string
  skin?: Record<string, unknown> | null
  to?: string
}

export interface PaletteSourceDefinition {
  id: string
  path: string
  url?: string
  mode: 'remote' | 'local'
  params?: Record<string, string | number>
  rows: (body: any) => any[]
  hit: (row: any) => PaletteHit
}
