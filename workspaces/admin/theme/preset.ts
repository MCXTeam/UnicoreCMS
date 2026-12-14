import { definePreset } from '@primeuix/styled'
import Aura from '@primevue/themes/aura'
import { COMPONENT_TOKENS } from './components'
import { ADMIN_TOKENS } from './tokens'

type Preset = Record<string, unknown>

const ADMIN_PRESET = definePreset(Aura as unknown as Preset, { ...ADMIN_TOKENS, components: COMPONENT_TOKENS }) as Preset

export const adminPreset = (themeTokens?: Record<string, unknown>): Preset =>
  themeTokens ? (definePreset(ADMIN_PRESET, themeTokens) as Preset) : ADMIN_PRESET
