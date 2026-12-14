import { LOG_PLAYER_SUGGESTIONS } from '~/constants/logs'
import type { AuditAction, AuditClass, AuditFilters, AuditLog, AuditPlayer } from '~/types/system'
import { logPlayerId, logQuery, translatedOr } from '~/utils/logs'

export function useAuditLog() {
  const { $api } = useNuxtApp()
  const route = useRoute()
  const { t } = useI18n()
  const classes = ref<AuditClass[]>([])
  const actions = ref<AuditAction[]>([])
  const players = ref<AuditPlayer[]>([])
  const player = ref<AuditPlayer | string | null>(null)
  const filters = reactive<AuditFilters>({ class: null, action: null, status: null })
  const table = useLazyTable<AuditLog>({ url: '/admin/logs', params: () => logQuery(filters, player.value) })

  const filterCount = computed(() => [logPlayerId(player.value), filters.class, filters.action, filters.status].filter(Boolean).length)

  function actionLabel(value: string) {
    const known = actions.value.find((entry) => entry.key === value)
    return translatedOr(t, known?.labelKey || `audit.action.${value}`, value)
  }

  function classLabel(value: string) {
    const known = classes.value.find((entry) => entry.id === value)
    return t(known ? known.labelKey : `audit.class.${value}`)
  }

  const classOptions = computed(() => classes.value.map((entry) => ({ value: entry.id, label: classLabel(entry.id) })))

  const actionOptions = computed(() =>
    actions.value
      .filter((entry) => !filters.class || entry.class === filters.class)
      .map((entry) => ({ value: entry.key, label: actionLabel(entry.key) })),
  )

  async function searchPlayers(query: string) {
    players.value = await $api
      .get('/users', { params: { search: query.trim(), limit: LOG_PLAYER_SUGGESTIONS } })
      .then((response) => response.data.data)
      .catch(() => [])
  }

  async function resolveRequestedPlayer() {
    const requested = String(route.query.player ?? '').trim()
    if (!requested) return
    const found = await $api
      .get('/users', { params: { search: requested, limit: 1 } })
      .then((response) => response.data.data)
      .catch(() => [])
    player.value = found?.[0] ?? requested
  }

  async function init() {
    await resolveRequestedPlayer()
    const [loadedClasses, loadedActions] = await Promise.all([
      $api
        .get('/admin/logs/classes')
        .then((response) => response.data)
        .catch(() => []),
      $api
        .get('/admin/logs/actions')
        .then((response) => response.data)
        .catch(() => []),
    ])
    classes.value = loadedClasses
    actions.value = loadedActions
    await table.load()
  }

  return { table, filters, player, players, filterCount, classOptions, actionOptions, actionLabel, classLabel, searchPlayers, init }
}
