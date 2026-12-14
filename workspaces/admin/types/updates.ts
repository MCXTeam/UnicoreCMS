import type { ComponentPart } from '~/constants/extensions'

export interface RebuildState {
  running: boolean
  log: string[]
  side?: string
  ok?: boolean
  error?: string
}

export interface UpdateOperation {
  id: string
  state: string
  createdAt: string
  manifest?: { version: string }
  changes?: { path: string; kind: string; resolved: boolean }[]
  artifacts?: { part: ComponentPart; accepted: boolean }[]
  extensions?: { id: string; name: string; requires: string }[]
  disabled?: string[]
  errors?: string[]
  failure?: string
  recoverable: boolean
  planHash?: string
}

export interface AdoptionPreview {
  fingerprint: string
  changes: string[]
  matching: number
  total: number
}

export interface UpdateJob {
  action: string
  createdAt: string
  state: string
  result?: AdoptionPreview | { adopted: true } | { id: string; state: string }
  error?: string
}

export interface UpdateStatus {
  configured: boolean
  setup?: { state: string } | null
  installation: { components: Record<ComponentPart, { version: string }> } | null
  operations: UpdateOperation[]
  jobs: UpdateJob[]
}

export interface UpdateRelease {
  id: string
  name: string
  notes: string
}

export type FileContent = string | { binary: true; bytes: number } | null

export interface UpdateDiff {
  base: FileContent
  local: FileContent
  target: FileContent
  result: FileContent
}

export interface SetupDiscovery {
  mode: 'pterodactyl' | 'managed' | 'pm2' | 'container' | 'manual'
  state: string
  checks: { linux: boolean; writable: boolean; docker?: boolean | null }
  canConnect: boolean | null
  pterodactylAvailable: boolean
  error?: string
  command?: string
  hostCommand?: string
}

export interface PterodactylPlan {
  name: string
  image: string
  allowed: boolean
  eggUrl: string
  fingerprint: string
}
