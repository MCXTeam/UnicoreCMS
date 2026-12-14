import { NEWS_PANEL_SCOPE } from 'unicore-common/news'
import type { PaletteSourceDefinition } from '~/types/search'
import { playerPath } from '~/utils/players'

export const PALETTE_RESULT_LIMIT = 5
export const PALETTE_DEBOUNCE_MS = 200
export const SEARCH_DEBOUNCE_MS = 300

const idMeta = (id: string | number) => `ID ${id}`

const pageRows = (body: any): any[] => body?.data ?? []

const listRows = (body: any): any[] => (Array.isArray(body) ? body : [])

export const PALETTE_SOURCES: PaletteSourceDefinition[] = [
  {
    id: 'users',
    path: '/users',
    mode: 'remote',
    rows: pageRows,
    hit: (user) => ({ id: user.uuid, label: user.username, meta: user.email, skin: user.skin ?? null, to: playerPath(user.uuid) }),
  },
  {
    id: 'products',
    path: '/store/products',
    mode: 'remote',
    rows: pageRows,
    hit: (product) => ({ id: product.id, label: product.name, meta: idMeta(product.id) }),
  },
  {
    id: 'categories',
    path: '/store/categories',
    mode: 'remote',
    rows: pageRows,
    hit: (category) => ({ id: category.id, label: category.name, meta: idMeta(category.id) }),
  },
  {
    id: 'kits',
    path: '/store/kits',
    mode: 'remote',
    rows: pageRows,
    hit: (kit) => ({ id: kit.id, label: kit.name, meta: idMeta(kit.id) }),
  },
  {
    id: 'news',
    path: '/news',
    mode: 'remote',
    params: { scope: NEWS_PANEL_SCOPE },
    rows: pageRows,
    hit: (news) => ({ id: news.id, label: news.title, meta: idMeta(news.id) }),
  },
  {
    id: 'roles',
    path: '/roles',
    url: '/admin/roles',
    mode: 'local',
    rows: (body) => listRows(body).filter((role) => role.grantable),
    hit: (role) => ({ id: role.id, label: role.name, meta: idMeta(role.id) }),
  },
  {
    id: 'servers',
    path: '/servers',
    mode: 'local',
    rows: listRows,
    hit: (server) => ({ id: server.id, label: server.name, meta: server.version || idMeta(server.id) }),
  },
]
