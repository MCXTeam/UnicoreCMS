import { UPDATE_EDITABLE_STATES, UPDATE_FINISHED_STATES } from '~/constants/updates'
import { UPDATE_STATE_TONE } from '~/constants/status/updates'
import type { FileContent, UpdateDiff, UpdateOperation, UpdateStatus } from '~/types/updates'
import type { PillTone } from '~/types/ui'

export const updateStateTone = (state: string): PillTone => UPDATE_STATE_TONE[state] ?? 'off'

export const isEditableOperation = (operation: Pick<UpdateOperation, 'state'> | null | undefined) =>
  UPDATE_EDITABLE_STATES.includes(operation?.state ?? '')

export const hasOutstandingOperation = (operation: Pick<UpdateOperation, 'state'> | null | undefined) =>
  operation != null && !UPDATE_FINISHED_STATES.includes(operation.state)

export const isSetupPending = (setup: UpdateStatus['setup']) => setup != null && setup.state !== 'ready'

export function fileContentText(value: FileContent): string {
  if (value === null) return '∅'

  return typeof value === 'string' ? value : `[${value.bytes} bytes]`
}

export const isBinaryResult = (diff: Pick<UpdateDiff, 'result'> | null) => diff?.result != null && typeof diff.result !== 'string'

export const diffResultText = (diff: Pick<UpdateDiff, 'result'>) => (typeof diff.result === 'string' ? diff.result : '')
