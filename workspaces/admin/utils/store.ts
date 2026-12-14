import type { StoreCategory, StoreKit } from '~/types/store'
import { omitKeys } from '~/utils/entity'

export function categoryPayload(category: StoreCategory) {
  return omitKeys(category, ['id'])
}

export function hasIncompleteKitItems(kit: Pick<StoreKit, 'items'>): boolean {
  return kit.items.some((item) => !item.product)
}

export function storeKitPayload(kit: StoreKit) {
  const rest = omitKeys(kit, ['id'])
  return {
    ...rest,
    servers: rest.servers.map((server) => server.id),
    categories: rest.categories.map((category) => category.id),
    items: rest.items.flatMap((item) => (item.product ? [{ product_id: item.product.id, amount: item.amount }] : [])),
  }
}
