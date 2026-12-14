import { useRouteAccess } from '~/composables/useNavigation'
import { playerPath } from '~/utils/players'

export function usePlayerLink() {
  const canOpen = useRouteAccess()

  return (uuid?: string | null) => {
    if (!uuid) return undefined
    const path = playerPath(uuid)
    return canOpen(path) ? path : undefined
  }
}
