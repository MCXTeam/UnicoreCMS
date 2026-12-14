import type { StoreProduct } from '~/types/store'

export const GIVE_ITEM = 0

export const GIVE_METHODS = [
  { value: GIVE_ITEM, label: 'admin.give_method_item' },
  { value: 1, label: 'admin.give_method_commands' },
  { value: 2, label: 'admin.give_method_rcon' },
]

export const VARIABLES = [
  { name: '{user.username}', label: 'admin.var_username' },
  { name: '{product.name}', label: 'admin.var_product_name' },
  { name: '{product.amount}', label: 'admin.var_product_amount' },
  { name: '{server.id}', label: 'admin.var_server_id' },
  { name: '{server.name}', label: 'admin.var_server_name' },
]

export const blankProduct = (): StoreProduct => ({
  id: null,
  name: null,
  description: null,
  price: null,
  sale: null,
  servers: [],
  categories: [],
  give_method: GIVE_ITEM,
  commands: null,
  icon: null,
  item_id: null,
  nbt: null,
  virtual_percent: null,
  hidden: false,
  giftable: true,
  multiple_of: null,
})
