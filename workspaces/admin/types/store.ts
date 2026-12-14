export interface StoreEntity {
  id: string | number
  name: string
  icon?: string | null
}

export interface StoreServer extends StoreEntity {
  id: string
}

export interface StoreProduct {
  id: number | null
  name: string | null
  description: string | null
  price: number | null
  sale: number | null
  servers: StoreServer[]
  categories: StoreEntity[]
  give_method: number
  commands: string[] | null
  icon: string | null
  item_id: string | null
  nbt: string | null
  virtual_percent: number | null
  hidden: boolean
  giftable: boolean
  multiple_of: number | null
}

export interface StoreProductRow extends StoreProduct {
  important?: boolean
}

export interface StoreCategory {
  id: number | null
  name: string | null
  description: string | null
  priority: number | null
  icon: string | null
}

export interface StoreCategoryRow extends StoreCategory {
  important?: boolean
}

export interface StoreKitItem {
  product: StoreEntity | null
  amount: number | null
}

export interface StoreKit {
  id: number | null
  name: string | null
  description: string | null
  price: number | null
  sale: number | null
  servers: StoreServer[]
  categories: StoreEntity[]
  items: StoreKitItem[]
  icon: string | null
  virtual_percent: number | null
  hidden: boolean
  giftable: boolean
}

export interface StoreKitRow extends StoreKit {
  important?: boolean
}
