export const COMPONENT_PARTS = ['server', 'client', 'admin'] as const

export type ComponentPart = (typeof COMPONENT_PARTS)[number]

export const EXTENSION_STEPS = ['enable', 'rebuild', 'restart'] as const

export type ExtensionStep = (typeof EXTENSION_STEPS)[number]

export const EXTENSION_TABS = ['installed', 'catalog'] as const

export type ExtensionTab = (typeof EXTENSION_TABS)[number]

export const THEME_SIDES = ['client', 'admin'] as const

export type ThemeSide = (typeof THEME_SIDES)[number]

export const THEME_SECTIONS = {
  client: { title: 'admin.themes_title', locked: 'admin.theme_locked', hint: 'admin.theme_hint', rebuilt: 'admin.theme_rebuild' },
  admin: {
    title: 'admin.themes_title_admin',
    locked: 'admin.theme_locked_admin',
    hint: 'admin.theme_hint_admin',
    rebuilt: 'admin.theme_rebuild_admin',
  },
} as const satisfies Record<ThemeSide, { title: string; locked: string; hint: string; rebuilt: string }>

export const EXTENSION_MESSAGE_LIFE = 8000

export const EXTENSION_ARCHIVE_ACCEPT = '.zip,application/zip,application/x-zip,application/x-zip-compressed,application/octet-stream'

export const PERM_EXTENSIONS_MANAGE = 'panel.extensions.manage'
