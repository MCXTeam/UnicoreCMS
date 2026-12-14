import { HTTP_STATUS } from '~/constants/http'

export interface ErrorPageCopy {
  icon: string
  title: string
  text: string
}

export const ERROR_PAGE_DEFAULT_CODE = 500

export const ERROR_PAGE_COPY: Record<number, ErrorPageCopy> = {
  [HTTP_STATUS.notFound]: { icon: 'pi pi-compass', title: 'error.not_found', text: 'error.not_found_hint' },
  [HTTP_STATUS.forbidden]: { icon: 'pi pi-lock', title: 'admin.access_denied', text: 'error.no_permission' },
}

export const ERROR_PAGE_FALLBACK_COPY: ErrorPageCopy = {
  icon: 'pi pi-exclamation-triangle',
  title: 'common.unknown_error',
  text: 'error.server_hint',
}

export const ERROR_PAGE_RETRY_EXCLUDED: readonly number[] = [HTTP_STATUS.forbidden, HTTP_STATUS.notFound]
