import { useConfirm } from 'primevue/useconfirm'
import { CONFIRM_ICON } from '~/constants/feedback'

interface ConfirmDialogOptions {
  header?: string
  message?: string
  acceptLabel?: string
  rejectLabel?: string
  danger?: boolean
}

interface ConfirmOptions extends ConfirmDialogOptions {
  accept: () => unknown
}

type ConfirmChoice = 'accept' | 'reject' | 'dismiss'

interface ConfirmHandlers {
  accept: () => unknown
  reject?: () => unknown
  onHide?: () => unknown
}

export function useConfirmAction() {
  const confirm = useConfirm()
  const { t } = useI18n()

  function open({ header, message, acceptLabel, rejectLabel, danger = false }: ConfirmDialogOptions, handlers: ConfirmHandlers) {
    confirm.require({
      header: header ?? t('admin.confirm'),
      message: message ?? t('admin.irreversible'),
      icon: CONFIRM_ICON,
      acceptProps: { label: acceptLabel ?? t('admin.yes'), severity: danger ? 'danger' : 'primary' },
      rejectProps: { label: rejectLabel ?? t('common.cancel'), severity: 'secondary', outlined: true },
      ...handlers,
    })
  }

  function ask({ accept, ...options }: ConfirmOptions) {
    open(options, { accept })
  }

  function remove(options: Omit<ConfirmOptions, 'danger'>) {
    ask({ header: t('admin.confirm_delete'), acceptLabel: t('admin.delete'), ...options, danger: true })
  }

  function choose(options: ConfirmDialogOptions): Promise<ConfirmChoice> {
    return new Promise((resolve) =>
      open(options, { accept: () => resolve('accept'), reject: () => resolve('reject'), onHide: () => resolve('dismiss') }),
    )
  }

  const decide = async (options: ConfirmDialogOptions) => (await choose(options)) === 'accept'

  return { ask, remove, decide, choose }
}
