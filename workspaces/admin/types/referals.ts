import type { SkinAsset } from '~/types/users'

export interface ReferalPlayer {
  uuid: string
  username: string
  skin?: SkinAsset | null
}

export interface ReferalRow {
  userUuid: string
  user: ReferalPlayer | null
  inviter: ReferalPlayer | null
  rewarded: boolean
}

export interface ReferalForm {
  user: ReferalPlayer | null
  inviter: ReferalPlayer | null
}
