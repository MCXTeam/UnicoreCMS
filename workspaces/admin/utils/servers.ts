import { blankServer, DELIVERY_RCON } from '~/constants/servers'
import type { ModForm, ModRow, ServerForm, ServerInstanceRow, ServerRow } from '~/types/servers'
import { pickKnown } from '~/utils/entity'
import { isConflict } from '~/utils/http'

export function serverFormFrom(raw: Partial<ServerForm>): ServerForm {
  const blank = blankServer()

  return {
    ...pickKnown(blank, raw),
    table: raw.table ?? [],
    instances: raw.instances ?? [],
    mods: raw.mods ?? [],
    query: { ...blank.query, ...raw.query },
    rcon: { ...blank.rcon, ...raw.rcon },
    delivery_mode: raw.delivery_mode ?? blank.delivery_mode,
    wipe: Boolean(raw.wipe),
  }
}

export function hasIncompleteInstances(instances: ServerInstanceRow[]): boolean {
  return instances.some((instance) => !instance.name || !instance.host)
}

export function serverPayload(server: ServerForm, creating: boolean) {
  const { id, image, icon, rcon, table, instances, mods, ...rest } = server

  return {
    ...rest,
    ...(creating ? { id } : {}),
    table: table.map((row, priority) => ({ ...row, priority })),
    instances: instances.map((instance, priority) => ({
      id: instance.id || undefined,
      name: instance.name,
      host: instance.host,
      port: instance.port || null,
      priority,
    })),
    mods: mods.map((mod) => mod.id),
    ...(server.delivery_mode === DELIVERY_RCON ? { rcon: rconPayload(rcon) } : {}),
  }
}

function rconPayload({ password, ...connection }: ServerForm['rcon']) {
  return password ? { ...connection, password } : connection
}

export function modFormFrom(row: ModRow): ModForm {
  return { id: row.id, name: row.name, link: row.link, description: row.description }
}

export function modPayload(mod: ModForm) {
  return { name: mod.name, link: mod.link, description: mod.description }
}

export function sortPayload(servers: Pick<ServerRow, 'id'>[]) {
  return { items: servers.map((server, priority) => ({ id: server.id, priority })) }
}

export function serverSaveFailureKey(error: unknown, creating: boolean): string {
  return creating && isConflict(error) ? 'admin.server_id_exists' : 'admin.invalid_data'
}
