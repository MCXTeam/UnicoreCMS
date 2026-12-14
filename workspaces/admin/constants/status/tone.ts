import type { StatusTone } from '~/types/ui'

export const STATUS_TONE_ICON: Record<StatusTone, string> = {
  done: 'pi pi-check-circle',
  wait: 'pi pi-clock',
  progress: 'pi pi-sync',
  error: 'pi pi-exclamation-circle',
  active: 'pi pi-play-circle',
  new: 'pi pi-sparkles',
  off: 'pi pi-minus-circle',
}
