import type { AttentionKind, AttentionSubject } from 'unicore-common/dashboard'
import { PUNISHMENT_SECTIONS } from '~/constants/punishments'
import { EXTENSION_TABS } from '~/constants/extensions'
import { QUERY_KEYS } from '~/constants/query-actions'
import type { AttentionTone } from '~/types/ui'

export interface AttentionDefinition {
  icon: string
  tone: AttentionTone
  title: string
  path: string
  link: (subject?: AttentionSubject) => string
}

export const ATTENTION_REFRESH_MS = 60_000

export const ATTENTION_TONE_RANK: Record<AttentionTone, number> = { error: 0, wait: 1, info: 2 }

export const ATTENTION_COUNT_MAX = 99

const extensionsLink = (path: string, tab?: (typeof EXTENSION_TABS)[number]) => () => (tab ? `${path}?${QUERY_KEYS.tab}=${tab}` : path)

export const ATTENTION_DEFINITIONS: Record<AttentionKind, AttentionDefinition> = {
  rcon_failed: {
    icon: 'pi pi-server',
    tone: 'error',
    title: 'admin.attention_rcon_failed',
    path: '/servers',
    link: (subject) => `/servers?${QUERY_KEYS.rcon}=${encodeURIComponent(subject?.id ?? '')}`,
  },
  punishment_purchases: {
    icon: 'pi pi-shield',
    tone: 'wait',
    title: 'admin.attention_punishment_purchases',
    path: '/punishments',
    link: () => `/punishments?${QUERY_KEYS.section}=${PUNISHMENT_SECTIONS.purchases}`,
  },
  webhook_failed: {
    icon: 'pi pi-send',
    tone: 'error',
    title: 'admin.attention_webhook_failed',
    path: '/news',
    link: (subject) => `/news?${QUERY_KEYS.publish}=${encodeURIComponent(subject?.id ?? '')}`,
  },
  module_broken: {
    icon: 'pi pi-exclamation-triangle',
    tone: 'error',
    title: 'admin.attention_module_broken',
    path: '/modules',
    link: extensionsLink('/modules'),
  },
  theme_broken: {
    icon: 'pi pi-exclamation-triangle',
    tone: 'error',
    title: 'admin.attention_theme_broken',
    path: '/themes',
    link: extensionsLink('/themes'),
  },
  module_update: {
    icon: 'pi pi-cloud-download',
    tone: 'info',
    title: 'admin.attention_module_update',
    path: '/modules',
    link: extensionsLink('/modules', 'catalog'),
  },
  theme_update: {
    icon: 'pi pi-cloud-download',
    tone: 'info',
    title: 'admin.attention_theme_update',
    path: '/themes',
    link: extensionsLink('/themes', 'catalog'),
  },
}
