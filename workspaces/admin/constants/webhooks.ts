import type { WebhookDraft } from '~/types/system'

export const blankWebhook = (): WebhookDraft => ({
  id: null,
  name: null,
  type: null,
  request: null,
  url: null,
  target: null,
  auto_publish: true,
  update_on_edit: true,
})

export const NEWS_WEBHOOK_TYPE = 'news_created'

export const DISCORD_REQUEST = 'discord'

export const WEBHOOK_URL_PLACEHOLDERS: Record<string, string> = {
  [DISCORD_REQUEST]: 'https://discord.com/api/webhooks/…',
}

export const WEBHOOK_URL_PLACEHOLDER_DEFAULT = 'https://example.com/hook'

export const WEBHOOK_TARGET_PLACEHOLDERS: Record<string, string> = {
  telegram: '@channel',
  [DISCORD_REQUEST]: '1234567890123456789',
}

export const WEBHOOK_TARGET_PLACEHOLDER_DEFAULT = '123456789'
