import type { InjectionKey, Ref } from 'vue'
import type { PermissionEntity } from 'unicore-common/permissions'

export interface AccessScope {
  entity: PermissionEntity
  creating: Ref<boolean>
  locked: Ref<boolean>
}

export const ACCESS_SCOPE_KEY: InjectionKey<AccessScope> = Symbol('unicore-access-scope')
