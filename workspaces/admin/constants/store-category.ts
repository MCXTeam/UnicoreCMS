import type { StoreCategory } from '~/types/store'

export const blankCategory = (): StoreCategory => ({
  id: null,
  name: null,
  description: null,
  priority: null,
  icon: null,
})
