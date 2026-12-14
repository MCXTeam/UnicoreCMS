import type { SkinAsset } from '~/types/users'

export const DEFAULT_SKIN_URL = '/default.png'

export function skinAssetUrl(
  apiBaseurl: string,
  asset: SkinAsset | null | undefined,
  fallback: string | null = DEFAULT_SKIN_URL,
): string | null {
  return asset?.file ? `${apiBaseurl}/${asset.file}` : fallback
}
