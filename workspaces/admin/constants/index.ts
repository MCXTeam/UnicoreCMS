export * from './access'
export * from './config-hints'

export const IMAGE_FALLBACK = '/placeholder.svg'

export const REBUILD_POLL_MS = 2000

export const fullSizeTemplate = (heading: string, text: string) =>
  `<div class="panel description-html">\n  <h2>${heading}</h2>\n  <p>${text}</p>\n</div>`

export { SANITIZE_CONFIG } from 'unicore-common/sanitize'

export { RCON_FIELD_MAP } from 'unicore-common/issuance'
