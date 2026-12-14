import type { LocaleMessages } from '~/types/content'

const valueOf = (messages: LocaleMessages, key: string) => messages[key] || ''

export const isChanged = (key: string, messages: LocaleMessages, original: LocaleMessages) =>
  valueOf(messages, key) !== valueOf(original, key)

export const countChanged = (keys: string[], messages: LocaleMessages, original: LocaleMessages) =>
  keys.filter((key) => isChanged(key, messages, original)).length

export function changedMessages(keys: string[], messages: LocaleMessages, original: LocaleMessages): LocaleMessages {
  return Object.fromEntries(keys.filter((key) => isChanged(key, messages, original)).map((key) => [key, valueOf(messages, key)]))
}

export const defaultLocaleCode = (locales: { code: string; is_default: boolean }[]) =>
  (locales.find((locale) => locale.is_default) || locales[0])?.code || null
