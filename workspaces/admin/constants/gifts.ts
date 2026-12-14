import type { Gift, GiftField, GiftType } from '~/types/gifts'

export const GIFT_TYPES: readonly { value: GiftType; label: string }[] = [
  { value: 'real', label: 'admin.gift_type_real' },
  { value: 'money', label: 'admin.gift_type_money' },
  { value: 'donate', label: 'cabinet.donate_group' },
  { value: 'permission', label: 'cabinet.donate_permission' },
  { value: 'product', label: 'cabinet.product' },
  { value: 'kit', label: 'store.kit' },
]

export const GIFT_FIELDS: Record<GiftType, readonly GiftField[]> = {
  real: ['amount'],
  money: ['server', 'amount'],
  donate: ['period', 'server', 'donate_group'],
  permission: ['period', 'server', 'donate_permission'],
  product: ['server', 'product', 'amount'],
  kit: ['server', 'kit'],
}

export const WEB_PERMISSION_TYPE = 'web'

export const blankGift = (): Gift => ({
  id: null,
  promocode: null,
  type: 'real',
  max_activations: null,
  expires: null,
  product: null,
  kit: null,
  donate_group: null,
  donate_permission: null,
  server: null,
  period: null,
  amount: null,
})

export const UNLIMITED = '∞'
