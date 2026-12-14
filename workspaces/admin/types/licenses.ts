import type { LicenseEntry } from 'unicore-api/licensing'

export type { LicenseEntry }

export type ActivationMode = 'license' | 'transfer'

export interface ActivationPayload {
  kind: LicenseEntry['kind']
  id: string
  productId: string
  releaseId: string
  licenseKey?: string
  transferCode?: string
}

export interface ActivationResult {
  replacementKey?: string
}

export interface TransferResult {
  transferCode: string
  readyAt: number
  expiresAt: number
}

export interface LicensesResponse {
  configured: boolean
  entries: LicenseEntry[]
}
