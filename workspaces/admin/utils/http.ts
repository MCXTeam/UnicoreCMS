import { HTTP_STATUS } from '~/constants/http'

export function statusCodeOf(error: unknown): number | undefined {
  return (error as { response?: { status?: number } } | null)?.response?.status
}

export function isConflict(error: unknown): boolean {
  return statusCodeOf(error) === HTTP_STATUS.conflict
}
