import type { RequestFailure } from '~/types/http'

export const CANCELED_CODE = 'ERR_CANCELED'

export const REQUEST_FAILURE_KEYS: Record<RequestFailure, string> = {
  network: 'error.network_failed',
  server: 'error.server_failed',
}

export const HTTP_STATUS = {
  unauthorized: 401,
  forbidden: 403,
  notFound: 404,
  conflict: 409,
  serverError: 500,
} as const
