import { GIFT_FIELDS, WEB_PERMISSION_TYPE, blankGift } from '~/constants/gifts'
import type { Gift, GiftField, GiftReferences } from '~/types/gifts'
import { matchOne, pickKnown } from '~/utils/entity'

export function giftFields(gift: Gift): readonly GiftField[] {
  const fields = GIFT_FIELDS[gift.type] ?? []
  const withoutServer = gift.type === 'permission' && (!gift.donate_permission || gift.donate_permission.type === WEB_PERMISSION_TYPE)
  return withoutServer ? fields.filter((field) => field !== 'server') : fields
}

export function giftFromApi(data: Partial<Gift>, references: GiftReferences): Gift {
  const gift = pickKnown(blankGift(), data)
  return {
    ...gift,
    expires: gift.expires ? new Date(gift.expires) : null,
    donate_group: matchOne(references.donateGroups, gift.donate_group),
    donate_permission: matchOne(references.donatePermissions, gift.donate_permission),
    server: matchOne(references.servers, gift.server),
    period: matchOne(references.periods, gift.period),
  }
}

export function giftPayload(gift: Gift) {
  const fields = giftFields(gift)
  const relevant = <T>(field: GiftField, value: T) => (fields.includes(field) ? value : undefined)
  return {
    promocode: gift.promocode,
    type: gift.type,
    max_activations: gift.max_activations ?? null,
    expires: gift.expires ?? null,
    kit: relevant('kit', gift.kit?.id),
    product: relevant('product', gift.product?.id),
    period: relevant('period', gift.period?.id),
    server: relevant('server', gift.server?.id),
    donate_group: relevant('donate_group', gift.donate_group?.id),
    donate_permission: relevant('donate_permission', gift.donate_permission?.id),
    amount: relevant('amount', gift.amount ?? undefined),
  }
}
