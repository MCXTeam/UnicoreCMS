import { LICENSE_ERROR_FALLBACK, LICENSE_ERROR_PREFIX, LICENSE_REASONS, LICENSE_REASON_FALLBACK } from '~/constants/licenses'
import type { ActivationMode, ActivationPayload } from '~/types/licenses'

export function licenseErrorKey(error: unknown): string {
  const message = (error as { response?: { data?: { message?: unknown } } })?.response?.data?.message

  return typeof message === 'string' && message.startsWith(LICENSE_ERROR_PREFIX) ? message : LICENSE_ERROR_FALLBACK
}

export const licenseReasonKey = (reason: string | null) =>
  reason && LICENSE_REASONS.includes(reason) ? `licensing.reason.${reason}` : LICENSE_REASON_FALLBACK

export function activationBody(
  form: Omit<ActivationPayload, 'licenseKey' | 'transferCode'>,
  mode: ActivationMode,
  secret: string,
): ActivationPayload {
  return { ...form, [mode === 'transfer' ? 'transferCode' : 'licenseKey']: secret }
}
