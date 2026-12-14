export const LICENSE_REASONS: readonly string[] = [
  'activation_required',
  'licensing_not_configured',
  'runtime_expired',
  'runtime_denied',
  'license_service_unavailable',
  'revoked',
  'artifact_tampered',
  'not_selected',
  'commercial_marker_missing',
  'unknown_commercial_product',
  'coordinator_unavailable',
]

export const LICENSE_ERROR_PREFIX = 'licensing.'

export const LICENSE_ERROR_FALLBACK = 'licensing.error.operation_failed'

export const LICENSE_REASON_FALLBACK = 'licensing.reason.operation_failed'

export const ACTIVATION_MODES = ['license', 'transfer'] as const

export const LICENSE_KINDS = ['module', 'theme'] as const
