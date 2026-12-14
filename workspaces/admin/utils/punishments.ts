import type { StatusMeta } from '~/types/ui'

const UNKNOWN_STATUS: StatusMeta = { tone: 'off', label: 'common.unknown' }

export function statusMetaOf(map: Record<string, StatusMeta>, key: string): StatusMeta {
  return map[key] ?? UNKNOWN_STATUS
}

export const kindLabelKey = (kind: string) => `cabinet.punishment_kind_${kind}`

export function saleRuleOptions(t: (key: string) => string) {
  return [
    { value: null, label: t('punishments.inherit') },
    { value: true, label: t('admin.yes') },
    { value: false, label: t('admin.no') },
  ]
}
