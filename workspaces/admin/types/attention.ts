import type { AttentionKind } from 'unicore-common/dashboard'
import type { AttentionTone } from '~/types/ui'

export interface AttentionEntry {
  key: string
  icon: string
  tone: AttentionTone
  title: string
  meta?: string
  path: string
  to: string
}

export interface AttentionFeedItem extends AttentionEntry {
  kind: AttentionKind
  count: number
}

export interface AttentionCounter {
  count: number
  tone: AttentionTone
}
