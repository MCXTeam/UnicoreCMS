import type { AttentionSignal } from 'unicore-common/dashboard'
import { ATTENTION_DEFINITIONS, ATTENTION_TONE_RANK } from '~/constants/attention'
import type { AttentionCounter, AttentionEntry, AttentionFeedItem } from '~/types/attention'
import type { Translate } from '~/types/i18n'
import type { ServerOnlineEntry } from '~/types/servers'

export function sortAttentionItems<T extends { tone: AttentionFeedItem['tone'] }>(items: T[]): T[] {
  return items
    .map((item, index) => ({ item, index }))
    .sort((a, b) => ATTENTION_TONE_RANK[a.item.tone] - ATTENTION_TONE_RANK[b.item.tone] || a.index - b.index)
    .map(({ item }) => item)
}

export function buildAttentionItems(signals: AttentionSignal[], translate: Translate): AttentionFeedItem[] {
  const items = signals
    .filter((signal) => signal.kind in ATTENTION_DEFINITIONS && signal.count > 0)
    .map((signal) => {
      const definition = ATTENTION_DEFINITIONS[signal.kind]

      return {
        key: `${signal.kind}:${signal.subject?.id ?? ''}`,
        kind: signal.kind,
        icon: definition.icon,
        tone: definition.tone,
        title: translate(definition.title, { count: signal.count, name: signal.subject?.name ?? '' }),
        path: definition.path,
        to: definition.link(signal.subject),
        count: signal.count,
      }
    })

  return sortAttentionItems(items)
}

export function sumAttention(counters: (AttentionCounter | undefined)[]): AttentionCounter | null {
  return counters.reduce<AttentionCounter | null>((total, counter) => {
    if (!counter) return total
    if (!total) return { ...counter }

    return {
      count: total.count + counter.count,
      tone: ATTENTION_TONE_RANK[counter.tone] < ATTENTION_TONE_RANK[total.tone] ? counter.tone : total.tone,
    }
  }, null)
}

export function attentionCounters(items: AttentionFeedItem[]): Record<string, AttentionCounter> {
  const counters: Record<string, AttentionCounter> = {}

  for (const item of items) counters[item.path] = sumAttention([counters[item.path], { count: item.count, tone: item.tone }])!

  return counters
}

export function serverDownAttention(servers: ServerOnlineEntry[], translate: Translate): AttentionEntry[] {
  const down = servers.filter((entry) => !entry.online)
  const base = { tone: 'error', icon: 'pi pi-server', path: '/servers', to: '/servers' } as const

  if (down.length > 1) {
    return [
      {
        ...base,
        key: 'servers-down',
        title: translate('admin.attention_servers_down', { count: down.length }),
        meta: down.map((entry) => entry.server.name).join(', '),
      },
    ]
  }

  return down.map((entry) => ({
    ...base,
    key: `server-${entry.server.id}`,
    title: translate('admin.attention_server_down', { name: entry.server.name }),
    meta: translate('admin.attention_server_down_hint'),
  }))
}
