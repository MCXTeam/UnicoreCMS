import { useToast } from 'primevue/usetoast'
import { TOAST_LIFE } from '~/constants/feedback'

type Severity = 'success' | 'info' | 'warn'

export function useNotify() {
  const toast = useToast()
  const { t } = useI18n()
  const { $utils } = useNuxtApp()

  const show =
    (severity: Severity) =>
    (detail: string, summary?: string, life: number = TOAST_LIFE[severity]) =>
      toast.add({ severity, summary, detail, life })

  return {
    success: show('success'),
    info: show('info'),
    warn: show('warn'),
    error: (error: unknown, fallbackKey = 'error.request_failed') => $utils.notifyError(error, t(fallbackKey)),
  }
}
