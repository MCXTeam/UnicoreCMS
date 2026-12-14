import { CANCELED_CODE, HTTP_STATUS } from '~/constants/http'
import type { RequestFailure } from '~/types/http'

export function statusCodeOf(error: unknown): number | undefined {
  return (error as { response?: { status?: number } } | null)?.response?.status
}

export function isConflict(error: unknown): boolean {
  return statusCodeOf(error) === HTTP_STATUS.conflict
}

export function isCanceled(error: unknown): boolean {
  return (error as { code?: string } | null)?.code === CANCELED_CODE
}

export function requestFailureOf(error: unknown): RequestFailure | null {
  const failure = error as { response?: { status?: number }; request?: unknown; code?: string } | null
  const status = failure?.response?.status

  if (status !== undefined) return status >= HTTP_STATUS.serverError ? 'server' : null

  return (failure?.request || failure?.code) && !isCanceled(failure) ? 'network' : null
}
