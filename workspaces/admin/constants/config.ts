import type { ConfigEntry } from '~/types/system'

export const CONFIG_VALUE_TYPES = [
  { id: 0, name: 'Number' },
  { id: 1, name: 'String' },
  { id: 2, name: 'Boolean' },
]

export const CONFIG_KEY_PATTERN = /^[a-z_]+$/

export const blankConfigEntry = (): ConfigEntry => ({ key: null, value: null, type: null, important: null })
