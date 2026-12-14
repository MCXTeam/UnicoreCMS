import type { StoreKit } from '~/types/store'

export const blankKit = (): StoreKit => ({
  id: null,
  name: null,
  description: null,
  price: null,
  sale: null,
  servers: [],
  categories: [],
  items: [],
  icon: null,
  virtual_percent: null,
  hidden: false,
  giftable: true,
})
