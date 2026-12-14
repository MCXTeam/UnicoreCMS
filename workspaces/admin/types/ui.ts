import type { Ref } from 'vue'

export type {
  AttentionTone,
  CalloutTone,
  Crumb,
  DeltaTone,
  KeyValueItem,
  MeterTone,
  PillTone,
  RowAction,
  StatusMeta,
  StatusTone,
} from 'unicore-api/admin'

export interface LoadStateHandlers {
  retry: () => unknown
  reset?: () => unknown
  search?: Ref<string>
}
