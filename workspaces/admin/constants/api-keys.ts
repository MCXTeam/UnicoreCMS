import type { ApiKeyDraft } from '~/types/system'

export const blankApiKey = (): ApiKeyDraft => ({ hint: null, comment: null, perms: [], allow: ['*'], servers: [] })
